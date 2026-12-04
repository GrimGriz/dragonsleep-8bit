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

### 2026-12-04 -- the field seat (a Code tab the lanes desk started) -- THE WORLD's road fights in the drawn art
- built: the random road and camp fights' field wears the hand-made outdoor maps' art by its ground (js/world.js W.fieldArt): the open road's grass, bare earth on the mountains, a gulch and the Rift; the road (ruts on the grid, two verges in ISO, plain dirt on ACROSS's diagonal); the art's trees by the ground with bushes and stumps, tufts and ferns, reeds where water meets land; the moving water and the stream; the roadside's fence on the rails; the Inn Yard's woodpile; the rubble's chips on rough ground; the rock in the caves' walls as Web Gulch's (no stalactites). Every square and rule as before.
- see it: `deep16/?world&fresh&noenc&simple=goblin,goblin,wolf&ground=<terrain>` -- woods, bog, farms, verge, gulch, gray, town, lake, rift, hills, plains; FIGHT for the simple fight, R (ON THE GRID) for the grid's field; `&camp` for a night's camp fight. Or any road fight on THE WORLD.
- judge: each ground reads as its place; the road; the fences and woodpiles; the mountains' and the gulch's rock, still drawn as walls along the edges (an open question in the maps lane, 12-04).
- commits: `44a1578c` (the art), `9569238d` (the door), on main, not on live

*(Nothing waiting. The card seat of 2026-12-04, before that day's ship, carded the seven entries that stood here: one card, `eyes-module-remove-1204`; the other six were the card system itself -- THE ASKING, THE MOMENT, the reel, the portraits, the glide, the cast and the card set -- which every card he answers now shows. PATCHLOG names them.)*
