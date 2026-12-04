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

**By kind -- the door and what ties each question to its moment:**

- **moves** (a figure's animation rows): each question's `cues` entry is the animation row it watches (`keepback`, `attack`, `hurt`, ... -- the sheet's own row name), `null` for the whole figure.
  - A figure that **fights**: a show. `deep16/?show=<kind>&want=<rows the director must bring>&lvl=3&seed=N`. Cards whose figures belong in ONE fight -- the same figure's several cards, foes that meet in the story -- are one **scene**: an entry in `DS.EYES_SCENES` (end of js/eyes.js; six spaces in) `{ obj, url }`, its door `deep16/?show=<kinds>&side=<kinds>&want=<rows>&ask=<rows>&lvl=3&seed=N` (deep16/js/show.js THE CAST), and `scene: '<id>'` on each row's `kind:` line. The seed pinned so a Replay re-runs the same fight. `mode=castall1204` must read every scene GREEN: every cued move played its two on every sheet that has it. Example: `pikes-and-bones-1204`.
  - A figure that **never fights** (town folk, a costume, a turn round the compass): the gallery, `deep16/?gallery&shelf=creatures&rows=<sheet>[,<sheet>]&lvl=3` -- THE REEL plays each cued row in the five drawn views and asks at each move's end.
- **places** (how a place reads): `steps` -- `[['<floor key>', x, y, '<what to look at>'], ...]` in walking order, the floor key as the door's floor names it, the square as the grid's corner readout shows it -- and `cues` `'step<i>'` (the step's own index) on each question about one spot, `null` for the whole place. THE GLIDE carries the camera to each step on its own, holds, and asks that step's questions there; Replay glides back to the spot. **`walk: true`** when the thing asked about shows only with the party there -- a see-through that opens round the party, an E, a cursor, words at a door: no glide; her arrows lead his feet, and a step's questions come up as the party reaches it (deep16/js/eyeswalk.js EW.tick). A step only where the floor key and square are sure from the map data or the beat's own code, never guessed; a question whose spot would give away a way to find gets no step.
- **faces** (talking portraits): `deep16/?portraits&who=<id>` -- the faces step themselves on a card; questions at the end.
- **words** (what someone says, a story beat): the scene simulator, `deep16/scenes.html#<id>` (the REVIEW shelf), for words; a story beat's own door for a beat. Questions at the end.
- **foes** (an AI's choice): a watched fight, `&watch&seed=N`, so it plays itself and replays the same; questions at the end.
- **rules**: a staged beat (a show door, the dice pinned) when the rule is to be *seen*; else a bench, no card.
- **controls, pocket, plumbing, balance, sound**: a live door -- his hands. The card arrives up with what to do; H brings the questions, one after another.
- **snoot**: `snoot-mode/` -- not dealt by her; the situations page.

**The card seat's checks before the ship:** `python tools/eyes-obj.py check`, `python dev/eyes-probe.py`, and the modes `castall1204`, `asking1204`, `moment1204` -- GREEN.

---

### 2026-12-04 -- the module-1204 seat -- REMOVE on LOAD MODULE, the game's own in a colour of their own
- built: THE MODULES (THE CAMP's LOAD MODULE / CHANGE MODULE): REMOVE at the picked module's top right takes one added FROM A FILE (or the table's own, DM mode on) out of the list after the press-again question, the one LOADED at THE CAMP unloaded with it; CLEAR ADDED at the folder row's end clears every one added from a file, after the same question. THE WAGON ROAD, THE FARE HOME and THE FEAST drawn teal, their REMOVE greyed ("comes with the game: it cannot be removed"); a folder's module refused too (its file is the folder's). (deep16/js/pocket.js PK.removeModule, drawModules; mode=modules1204)
- see it: deep16/?pocket -- THE PARTY, NEXT: THE CAMP, LOAD MODULE; FROM A FILE any module file, pick it, REMOVE, REMOVE again.
- judge: his *"special color and remove block on the modules that 'come with the game'"* -- the teal beside the rest; REMOVE's place; CLEAR ADDED as his *"clear the roster"*; the questions' words.
- commits: branch module-1204

### 2026-12-04 -- a Code tab he opened on the eyes rows and her card -- the card set cast, and place cards asking at their spots
- built: all 113 moves cards cast (two shared battles -- pikes-and-bones now also answers the skeleton crypt card; harpies, rust monster and aboleths -- 25 shows of their own with the dice pinned, 41 on the reel, 40 at their story doors; `deep16/js/show.js` A SHOW OF ITS OWN takes `&want=` and `&seed=` with no side; `mode=castall1204` holds every show door to its asked moves); 51 place cards: 68 questions tied to a step, steps added to 9 from the map data, 11 `walk` cards for what shows only with the party there; THE GLIDE asks a step's questions at its hold and R glides back; a walk card asks as the party reaches the step (`deep16/js/eyeswalk.js`).
- see it: any moves card in her deck now opens its battle; any place card glides or walks.
- judge: whether the battles' pairings make sense to him; the place questions arriving at the right spot.
- commits: branch cast-1204

### 2026-12-04 -- a Code tab he opened on the eyes rows and her card -- THE CAST: pikemen against skeletons, the show with two sides
- built: `?show=<kinds>&side=<kinds>&want=<rows>&ask=<rows>&seed=N` -- the shown creatures against a side of creatures (in the four watchers' place), the wanted rows staged by the game's own actions till each has played twice (KEEP BACK through a set pike line, SHOVE by the SRD contest, PIKE RANK as the pike's own blow with the rank's flag -- no shield wall on this floor), each asked row captioned its first two times (deep16/js/show.js THE CAST; mode=cast1204). The three pike cards answer from one sitting: `pikes-and-bones-1204` in js/eyes.js DS.EYES_SCENES, seed 1 pinned.
- see it: her next deck's first card (two draggers and two Line Guard pikemen against two helmed and two bare skeletons), or that scene's door.
- judge: the pike moves as named; whether the captions crowd; the SHOVE row whole or clipped; PIKE RANK shown without a wall; about 1:45 a play.
- commits: branch eyes-1204

### 2026-12-04 -- a Code tab he opened on the eyes rows and her card -- the camera glides along a place card's walk
- built: on a card whose row is `places` and has steps on this floor, the camera pans to each step in turn, holds on it with the step's words, ticks it seen, then the question comes up (deep16/js/eyeswalk.js).
- see it: any places card with a walk, from her deck.
- judge: the pace of the glide and the hold; whether the camera lands where the step's words point.
- commits: branch eyes-1204

### 2026-12-04 -- a Code tab he opened on the eyes rows and her card -- portraits step by themselves on a card
- built: on a card's page the portrait show steps each face about 3 s (longer than its own row's loop), then the question comes up and it goes round again; off a card nothing changes (deep16/js/counter.js C.autoFaces).
- see it: any faces card from her deck, e.g. Hask's or Tobin's portrait.
- judge: whether 3 s a face is the right pace to read the words and see the mood.
- commits: branch eyes-1204

### 2026-12-04 -- a Code tab he opened on the eyes rows and her card -- the gallery plays a card's asked moves by itself
- built: on a card, the creatures shelf plays each move the questions name in the five drawn views (S, SE, E, NE, N), the move and the view named over the floor, then the question comes up; a key of his own takes the shelf back (deep16/js/onegallery.js THE REEL).
- see it: the pike wall's KEEPBACK and SHOVE card, or any gallery card about a figure's moves.
- judge: the hold on each view; whether the line over the floor says enough.
- commits: branch eyes-1204

### 2026-12-04 -- a Code tab he opened on the eyes rows and her card -- THE ASKING: her card asks yes/no after the scene plays
- built: every waiting row has a `kind` and one to four `asks`; the scene plays once, and each move's questions come up at that move's moment with the fight held -- Yes / No (a line for his words) / Replay, Replay putting back just the parts that showed the move -- the rest at the scene's end; the last answer marks the card and flips the next (js/tour.js THE ASKING and THE MOMENT, deep16/js/asking.js, deep16/js/battle.js Battle.tellCard, js/eyes.js); 27 rows the benches already answer cut (receipts/eyes-benched-2026-12-04.md).
- see it: her next deck -- the first card is the pike wall's KEEPBACK and SHOVE.
- judge: whether the box comes up at the right moment, the replay between questions, and whether the questions are the right ones to ask.
- commits: branch eyes-1204
