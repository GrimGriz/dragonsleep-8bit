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

---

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
