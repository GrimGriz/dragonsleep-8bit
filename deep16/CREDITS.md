# DEEP16 — art credits

Every sprite sheet in `deep16/art/` is made by the tools in `tools/` from the sources below. The engine's floor, walls,
stalagmites, cocoons and rubble are drawn in code (`deep16/js/iso.js`, `deep16/js/art.js`); the font is the 8-bit game's own.

## Music

- **The Ballad of Grizwald Gaius Grim** — by **Neal Daedalus**: the tune of the world map (`corridor`) and of General Grimlock Grim's
  fight (`ballad`), written out for the game's synth in `js/audio.js` from a sheet Griz brought. It keeps its author's terms.
- Every other tune in `js/audio.js` was written for this game.

## Pipeline 1 — Blender pre-render (`*_p1`), CC0

- **KayKit : Adventurers Character Pack 1.0** — Kay Lousberg, www.kaylousberg.com — **CC0 1.0**.
  https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0 — Barbarian (Barley, with a threshing flail
  modelled in `tools/render-sprites.py` in place of the axe), Mage (Aurdin), Rogue (Vivian), Knight (Lymen), Rogue_Hooded
  (the drow; its upper half again as the drider's rider); atlas cells recoloured per `tools/deep16-figures.json`. Credit is not
  required by the licence; given gladly.
- **Spider** — br-n518, OpenGameArt — **CC0**. `spider_1.blend` (https://opengameart.org/sites/default/files/spider_1.blend),
  rescaled and tinted violet for the phase spider, and darker under the drider (the drow rider mounted on its thorax bone by the
  `rider` block in `tools/render-sprites.py`, 09-27).
- **Quaternius** — quaternius.com, all **CC0** (each pack's `License.txt` rides in `_src/quaternius/<pack>/`), pulled 09-27:
  **Easy Enemy Pack** (Jan 2019: Frog, Rat, Snake, Snake_Angry, Spider, Wasp — `giantrat_p1`, `giantspider_p1`);
  **Animated Monster Pack** (Aug 2018: Bat, Dragon, Skeleton, Slime); **Ultimate Animated Animal Pack** (Jul 2021: Alpaca,
  Bull, Cow, Deer, Donkey, Fox, Horse, Horse_White, Husky, ShibaInu, Stag, Wolf — `wolf_p1`); **Ultimate Monsters**
  (Oct 2022, 50 in Big / Blob / Flying — Yeti as `troll_p1` till 10-04). Credit is not required by the licence; given gladly.
  The ladder's sheets (09-27, graded or recoloured per `tools/deep16-figures.json`): Easy Enemy Snake_Angry (`naga_p1`),
  Snake (`keeper_p1`), Spider (`wolfspider_p1`); Animated Monster Bat (`giantbat_p1`), Slime (`pudding_p1`, `puddingm_p1`,
  `ochrejelly_p1`, `ochrejellym_p1`, `grayooze_p1`); Animals Wolf (`worg_p1`), Husky (`hyena_p1`), Horse and Horse_White (`horse_p1`, `horsegrey_p1`: the wagon's team); Ultimate Monsters Big
  Alien (`ettercap_p1`), BlueDemon (`stonegiant_p1` till 10-04, `earthelemental_p1`), Cactoro (`roper_p1` till 10-01e), Dino (`bulette_p1`),
  Frog (`chuul_p1`), Monkroose (`bugbearchief_p1` till 10-28), Orc (`hobgoblin_p1` till 10-07), Orc_Skull (`hobsergeant_p1` till 10-07), Tribal
  (`gnoll_p1`, `gloryseeker_p1`); Blob GreenSpikyBlob (`otyugh_p1`; `xorn_p1` till 10-01d); Flying Ghost (`cloaker_p1`), Glub
  (`darkmantle_p1`), Squidle (`grick_p1` till 10-02). KayKit Adventurers again for the people: Knight (`guard_p1`, `veteran_p1`),
  Barbarian (`hask_p0`, `hask_p1` till 11-21, `crewman_p1`, `brawler_p1`, `duergar_p1`), Rogue (`wheelwright_p1`), Rogue_Hooded (`assassin_p1`,
  `amara_p1`), Mage (`spellweaver_p1`, `willem_p1`); the OpenGameArt spider at three squares (`broodmother_p1`).

## Pipeline 1b — a printable model, rigged and posed (`*_p1` with a `toon` look), CC BY — attribution required

The recipe: `deep16/blender-monsters.md`. Each model's files live in `deep16/_src/<creature>/` (gitignored); its build script in `tools/`.

- **Xorn** — **mz4250**, Thingiverse thing:2847683, https://www.thingiverse.com/thing:2847683 — licensed under
  **Creative Commons Attribution 4.0** (https://creativecommons.org/licenses/by/4.0/). Used: `Xorn_Updated.blend` (his base mesh)
  and `Xorn_Updated_sculpted.blend` (the sculpt). **Changed** by `tools/xorn-blend.py` (10-01d): the print base dropped, the sculpt
  decimated to 300k triangles, coloured (speckled grey and brown stone, gems, eyes, teeth, the throat), rigged with a skeleton found
  in the base mesh, posed into ten rows in code, rendered in the toon look (`tools/blender_look.py`) and snapped to the DEEP16
  palette (`xorn_p1`). His Patreon: https://www.patreon.com/mz4250.
- **Roper** — **mz4250**, "Roper 2025", Thingiverse thing:7410664, https://www.thingiverse.com/thing:7410664 — licensed under
  **Creative Commons Attribution-ShareAlike** (the listing's "Creative Commons - Attribution - Share Alike"; the zip's LICENSE.txt names
  no version), so `roper_p1` is shared alike under the same licence, as the LPC sheets are. Used: `Roper_for_FDM_body.stl` (the open
  roper without its tendrils), `Roper_Hiding.stl` (the shut one, a stalagmite) and `Roper_Tentacle_for_FDM...stl` (one tendril, six
  times). **Changed** by `tools/roper-blend.py` (10-01e): decimated, the tendril shortened along its length, coloured (the stone, the eye,
  the teeth, the throat), the tendrils set in the body's six sockets, rigged (a chain of ten bones down each), posed into rows in code,
  rendered in the toon look and snapped to the DEEP16 palette (`roper_p1`). His Patreon: https://mz4250.com/.
- **Grick** — **mz4250**, "Grick Updated", Thingiverse thing:4738607, https://www.thingiverse.com/thing:4738607 — licensed under
  **Creative Commons Attribution** (the listing's "Creative Commons - Attribution"; the zip's LICENSE.txt names no version). Used:
  `Grick_Updated_posed.blend` (the sculpt on his own rig, 92 bones and their weights, in the miniature's pose). **Changed** by
  `tools/grick-blend.py` (10-02): the print base dropped, the rig re-origined on its foot, the sculpt decimated to 224k triangles,
  coloured (the hide and its belly, the beak, the mouth, the tentacles' hooks), posed into rows in code as bends on his own pose,
  rendered in the toon look and snapped to the DEEP16 palette (`grick_p1`). His Patreon: https://www.patreon.com/mz4250.
- **Troll** — **mz4250**, "Troll Updated", Thingiverse thing:4134313, https://www.thingiverse.com/thing:4134313 — licensed under
  **Creative Commons Attribution** (the download page's "Creative Commons - Attribution"). Used: `Troll_Updated_posed.blend` (the sculpt on his
  own rig, 65 bones and their weights, in the miniature's lunge). **Changed** by `tools/troll-blend.py` (10-04): the print base dropped, the rig
  re-origined on its foot, an Armature modifier ahead of the Subsurf, coloured (the green hide, the claws, the jaw), posed into rows in code
  (stood up from his lunge, the limbs placed by a two-bone solve on his rig), rendered in the toon look and snapped to the DEEP16 palette (`troll_p1`). His Patreon: https://www.patreon.com/mz4250.
- **Stone Giant (female)** — **mz4250**, "Stone Giant Updated" (the listing carries the female club model), Thingiverse thing:4157322, https://www.thingiverse.com/thing:4157322 — licensed under **Creative Commons Attribution** (the download page's "Creative Commons - Attribution"). Used: `Stone_Giant_Female_Sculpted.blend` (a 327k-point sculpt of the giantess, her club, and 24 vertex groups; his armature in that file is not used). **Changed** by `tools/stonegiant-blend.py` (10-04): the print base dropped, a skeleton fitted from her weight groups and the weights spread over the points the sculpt's subdivision left bare, coloured (grey stone skin, leather, linen, the club's wood), posed into rows in code and on the poser page, rendered in the toon look and snapped to the DEEP16 palette (`stonegiant_p1`). His Patreon: https://www.patreon.com/mz4250.
- **Stone Giant (male)** — **mz4250**, "Stone Giant Updated", the same listing (Thingiverse thing:4157322, https://www.thingiverse.com/thing:4157322) — licensed under **Creative Commons Attribution**. Used: `Stone_Giant_Updated.blend_Sculpted.blend` (a 120k-point sculpt of the giant in his tunic, his spiked club, 24 vertex groups). **Changed** by `tools/stonegiantm-blend.py` (10-04, the stone giant's second look): the print base dropped, a skeleton fitted from his weight groups and the weights spread over the points left bare, coloured (grey stone skin, linen, leather, the club's wood), posed into rows in code with the club in both hands, rendered in the toon look and snapped to the DEEP16 palette (`stonegiantm_p1`). His Patreon: https://www.patreon.com/mz4250.

## Pipeline 2 — generated (`denny_p2`, `denny_p3`, `beholda_p2`, `beholda_p3`, `rascal_p2`, `chuul_p2`, `crawler_p2`, `gnoll_p2`, `gloryseeker_p2`, `cloaker_p2`, `ettercap_p2`, `otyugh_p2`, `hyena_p2`, `bulette_p2`, `owl_p2`, `snowyowl_p2`)

- **Denny** — a character sheet generated by Griz (GrimGriz), 2026-09-27, cleaned to the palette by `tools/denny-sheet.py`. His TAUNT, DENIM DAMAGE and CANNONBALL rows (the MPMon's, 10-06) are cut from the same sheet's poses. **`denny_p3`** (10-07): his third sheet, two sheets generated by Griz (his fighting moves; the Lobstah Hug, the climb and the falls), cut by `tools/denny-p3.py` over `tools/sheetrows.py`, the walk his second sheet's.
- **Beholda** — "Beholda, the Benevolent Beholder", a sprite sheet generated by Griz, 2026-10-06, cut and cleaned to the palette by `tools/beholda-sheet.py` (a stand-in till her second sheet). **`beholda_p3`** (10-07): her second sheet, generated by Griz, every row hers, cut by `tools/beholda-p3.py` over `tools/sheetrows.py`; her VNA Bubble (`art/vna-bubble.png`) is Griz's own bubble art.
- **Rascal** (`rascal_p2`) — three sprite sheets generated by Griz, 2026-10-07 (from the pastes in `deep16-art-in-hand.md`, his needle-felted figure the model: sheet 1 redone with the felt's face and a charcoal hat, sheet 2's walk and four new moves, a second take on the bow), cut and cleaned to the palette by `tools/rascal-sheet-p2.py` over `tools/sheetrows.py`; the rows face left so his claw arm shows. His first sheet (2026-10-06, `rascal_p1`) retired 10-07.
- **The chuul** — two sheets (a turnaround; the walk, the claw, the death) generated by Griz with Grok, 2026-09-27, regraded to wet stone and cleaned to the palette by `tools/chuul-sheet.py`. It replaces the Quaternius frog that stood in (`chuul_p1`, kept).
- **The crawler** — one sheet (three views; idle, crawl, tentacles, bite, hurt, death seen from the side) generated by Griz with Grok, 2026-09-27, cut and snapped to the palette by `tools/crawler-sheet.py`, its colours as drawn; the top view stands for the north facing (there is no rear view). It replaces the snake stand-in (`crawler_p1`).
- **The gnolls** — two sheets (a turnaround; idle, walk, run, the spear, hurt, death from the side; idle variations, back views and more) generated by Griz, 2026-09-28, cut and snapped to the palette by `tools/gnoll-sheet.py`: the gnoll in the Hills tribe's blue as drawn (`gnoll_p2`), the Snoot's glory-seekers recoloured to the Desert tribe's red (`gloryseeker_p2`). They replace the Quaternius Tribal stand-ins (`gnoll_p1`, `gloryseeker_p1`, kept).

- **The cloaker** (`cloaker_p2`) — two sheets (the roost and the side flight; the manta from the front and the back) generated by Griz, 2026-09-29, keyed off their checkerboard, posed into the hover, glide, lunge and death, and snapped to the palette by `tools/cloaker-sheet.py`. It replaces the Flying Ghost stand-in (`cloaker_p1`).
- **The ettercap** (`ettercap_p2`) — two sheets (movement and core: idle, the walk four ways, hit, death; combat and specials: bite, claws, the web shot, recovery and more) generated by Griz, 2026-09-29, cut and snapped to the palette by `tools/ettercap-sheet.py`, the hide's purple lifted so it survives the snap; a third (sitting on a mossy stump, braiding a three-strand cord of silk: `braid`), 2026-09-30, which the 8-bit game's Web Gulch map also draws from by hand (`js/world.js` PROPS.ettercap). It replaces the Ultimate Monsters Alien stand-in (`ettercap_p1`, kept).
- **The otyugh** (`otyugh_p2`) — one sheet (a turnaround; half sunk in its pool, the rise, walk, tentacle slam, bite, hurt, death) generated by Griz, 2026-09-29, cut and snapped to the palette by `tools/otyugh-sheet.py`. It replaces the GreenSpikyBlob stand-in (`otyugh_p1`, kept).
- **The hyena** (`hyena_p2`) — one sheet (a turnaround; idle, walk, run, bite, laugh, hurt, death) generated by Griz, 2026-09-29, cut and snapped to the palette by `tools/hyena-sheet.py`. It replaces the Husky stand-in (`hyena_p1`, kept).
- **The bulette** (`bulette_p2`) — two sheets (idle, walk, burrow, emerge and the leap on a baked checkerboard; a turnaround, hurt, death, walks toward and away) generated by Griz, 2026-09-29, keyed and snapped to the palette by `tools/bulette-sheet.py`. It replaces the Ultimate Monsters Dino stand-in (`bulette_p1`, kept).
- **The owls** (`owl_p2`, `snowyowl_p2`: Find Familiar's) — two sheets each (perch or stand, hover, fly, harass, flyby, hurt, vanish; turnarounds, flights toward and away) generated by Griz, 2026-09-29, cut and snapped to the palette by `tools/owl-sheet.py`.
- **The giant boar** (`giantboar_p2`) — one sheet of two (a wild boar: idle, walk, walks toward and away, run, charge and gore, bite, hit, death, sprint, turn) generated by Griz, 2026-09-30, cut and snapped to the palette by `tools/boar-sheet.py`, each row brought to the walk's size (the page draws its lower rows smaller). It replaces the Quaternius Bull stand-in, which was turned to face backwards and charged tail-first (`giantboar_p1`, kept).

## Pipeline 0 — LPC (`*_p0`): CC-BY-SA 3.0 / GPL 3.0 / OGA-BY 3.0 / CC-BY (per entry) — attribution required, share-alike

The `*_p0` sheets are derivatives of the art credited below and are distributed under the same licences.

`kid1_p0` and `kid2_p0` (the wagon yard's children, 09-27) are made of Aurdin's layers only (the teen body, the human
male head, the plain skirt, the basic shoes, the longsleeve, the messy hair), recoloured and shrunk to 80%: every entry
below that says "Used by: aurdin" (but the robe belt and the staff) credits them too.

Licence texts: CC-BY-SA 3.0 https://creativecommons.org/licenses/by-sa/3.0/ , CC-BY 3.0 https://creativecommons.org/licenses/by/3.0/ , OGA-BY 3.0 https://static.opengameart.org/OGA-BY-3.0.txt , GPL 3.0 https://www.gnu.org/licenses/gpl-3.0.html

## body/body.json -- "Body Color"

Used by: aurdin, barley, drow, lymen, vivian

- **file** `body/bodies/male`
  - authors: bluecarrot16, JaidynReiman, Benjamin K. Smith (BenCreating), Evert, Eliza Wyatt (ElizaWy), TheraHedwig, MuffinElZangano, Durrani, Johannes Sjölund (wulax), Stephen Challener (Redshrike)
  - licences: OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles
  - https://opengameart.org/content/lpc-medieval-fantasy-character-sprites
  - https://opengameart.org/content/lpc-male-jumping-animation-by-durrani
  - https://opengameart.org/content/lpc-runcycle-and-diagonal-walkcycle
  - https://opengameart.org/content/lpc-revised-character-basics
  - https://opengameart.org/content/lpc-be-seated
  - https://opengameart.org/content/lpc-runcycle-for-male-muscular-and-pregnant-character-bases-with-modular-heads
  - https://opengameart.org/content/lpc-jump-expanded
  - https://opengameart.org/content/lpc-character-bases
  - notes: see details at https://opengameart.org/content/lpc-character-bases; 'Thick' Male Revised Run/Climb by JaidynReiman (based on ElizaWy's LPC Revised)
- **file** `body/bodies/female`
  - authors: Benjamin K. Smith (BenCreating), bluecarrot16, TheraHedwig, Evert, MuffinElZangano, Durrani, Pierre Vigier (pvigier), ElizaWy, Matthew Krohn (makrohn), Johannes Sjölund (wulax), Stephen Challener (Redshrike)
  - licences: OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles
  - https://opengameart.org/content/lpc-medieval-fantasy-character-sprites
  - https://opengameart.org/content/lpc-ladies
  - https://opengameart.org/content/lpc-7-womens-shirts
  - https://opengameart.org/content/lpc-jump-expanded
  - https://opengameart.org/content/lpc-be-seated
  - https://opengameart.org/content/lpc-revised-character-basics
  - https://gitlab.com/vagabondgame/lpc-characters
  - https://opengameart.org/content/lpc-male-jumping-animation-by-durrani
  - https://opengameart.org/content/lpc-runcycle-and-diagonal-walkcycle
  - notes: see details at https://opengameart.org/content/lpc-character-bases
- **file** `body/bodies/teen`
  - authors: bluecarrot16, Evert, TheraHedwig, Benjamin K. Smith (BenCreating), MuffinElZangano, Durrani, Pierre Vigier (pvigier), Eliza Wyatt (ElizaWy), Matthew Krohn (makrohn), Johannes Sjölund (wulax), Stephen Challener (Redshrike)
  - licences: OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles
  - https://opengameart.org/content/lpc-medieval-fantasy-character-sprites
  - https://opengameart.org/content/lpc-ladies
  - https://opengameart.org/content/lpc-teen-unisex-base-clothes
  - https://opengameart.org/content/lpc-jump-expanded
  - https://opengameart.org/content/lpc-revised-character-basics
  - https://opengameart.org/content/lpc-be-seated
  - https://gitlab.com/vagabondgame/lpc-characters
  - https://opengameart.org/content/lpc-male-jumping-animation-by-durrani
  - https://opengameart.org/content/lpc-jump-expanded

## feet/boots/feet_boots_basic.json -- "Basic Boots"

Used by: barley, drow, lymen, vivian

- **file** `feet/boots/basic`
  - authors: JaidynReiman, bluecarrot16, Nila122
  - licences: OGA-BY 3.0, CC-BY-SA 3.0, GPL 2.0, GPL 3.0
  - https://opengameart.org/content/lpc-clothes-and-hair
  - https://opengameart.org/content/lpc-expanded-socks-shoes
  - notes: original by Nila122, edited for male and v3 bases by bluecarrot16, Jump/Sit/Emote/Run/Revised Combat by JaidynReiman
- **file** `feet/boots/basic/thin`
  - authors: JaidynReiman, bluecarrot16, Nila122
  - licences: OGA-BY 3.0, CC-BY-SA 3.0, GPL 2.0, GPL 3.0
  - https://opengameart.org/content/lpc-clothes-and-hair
  - https://opengameart.org/content/lpc-expanded-socks-shoes
  - notes: original by Nila122, edited for v3 bases by bluecarrot16, Jump/Sit/Emote/Run/Revised Combat by JaidynReiman

## feet/shoes/feet_shoes_basic.json -- "Basic Shoes"

Used by: aurdin

- **file** `feet/shoes`
  - authors: JaidynReiman, bluecarrot16, Johannes Sjölund (wulax)
  - licences: OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/lpc-medieval-fantasy-character-sprites
  - http://opengameart.org/content/lpc-clothing-updates
  - https://opengameart.org/content/lpc-expanded-socks-shoes
  - notes: original by wulax, edited for v3 base by bluecarrot16, Jump/Sit/Emote/Run/Revised Combat by JaidynReiman
- **file** `feet/shoes/basic/thin`
  - authors: JaidynReiman, Joe White, Johannes Sjölund (wulax)
  - licences: OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/lpc-medieval-fantasy-character-sprites
  - http://opengameart.org/content/lpc-clothing-updates
  - https://opengameart.org/content/lpc-expanded-socks-shoes
  - notes: original by wulax, edited for female base by Joe White, edited for v3 base by bluecarrot16, Jump/Sit/Emote/Run/Revised Combat by JaidynReiman

## hair/long/hair_long.json -- "Long"

Used by: vivian

- **file** `hair/long`
  - authors: JaidynReiman, Manuel Riecke (MrBeast)
  - licences: CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles
  - https://opengameart.org/content/lpc-expanded-hair

## hair/short/hair_messy1.json -- "Messy1"

Used by: barley

- **file** `hair/messy1`
  - authors: JaidynReiman, Manuel Riecke (MrBeast)
  - licences: CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles
  - https://opengameart.org/content/lpc-expanded-hair

## hair/short/hair_messy2.json -- "Messy2"

Used by: aurdin, lymen

- **file** `hair/messy2`
  - authors: JaidynReiman, Manuel Riecke (MrBeast)
  - licences: CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles
  - https://opengameart.org/content/lpc-expanded-hair

## hair/xlong/hair_xlong.json -- "Xlong"

Used by: drow

- **file** `hair/xlong`
  - authors: JaidynReiman, Nila122
  - licences: OGA-BY 3.0, CC-BY-SA 3.0, GPL 2.0, GPL 3.0
  - https://opengameart.org/content/lpc-clothes-and-hair
  - https://opengameart.org/content/lpc-expanded-xlong-hair
  - notes: Original by Nila122; cleaned up, resplit into separate layers, and added jump/run/sit/revised combat by JaidynReiman

## head/ears/head_ears_elven.json -- "Elven ears"

Used by: drow

- **file** `head/ears/elven`
  - authors: JaidynReiman, bluecarrot16, Thane Brimhall (pennomi), laetissima, Matthew Krohn (makrohn), JaidynReiman
  - licences: GPL 3.0, CC-BY-SA 3.0
  - https://opengameart.org/content/lpc-base-character-expressions
  - http://opengameart.org/content/lpc-clothing-updates
  - notes: adapted to v3 base by bluecarrot16; expanded to other animations and child by JaidynReiman

## head/heads/fantasy/heads_orc_male.json -- "Orc male"

Used by: lymen

- **file** `head/heads/orc/male`
  - authors: bluecarrot16, Matthew Krohn (makrohn), Stephen Challener (Redshrike), Zi Ye
  - licences: OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/four-characters-my-lpc-entries
  - https://opengameart.org/content/sinbad-the-ogre
  - https://opengameart.org/content/lpc-male-sheets
  - https://opengameart.org/content/lpc-character-bases
  - notes: Sinbad the ogre design by Zi Ye, original 4-direction sprite by Redshrike, additional hurt/cast animations by makrohn, headless version by bluecarrot16

## head/heads/human/heads_human_female.json -- "Human Female"

Used by: drow, vivian

- **file** `head/heads/human/female`
  - authors: bluecarrot16, Benjamin K. Smith (BenCreating), Stephen Challener (Redshrike)
  - licences: OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/
  - https://opengameart.org/content/lpc-character-bases
  - notes: original head by Redshrike, tweaks by BenCreating, modular version by bluecarrot16

## head/heads/human/heads_human_male.json -- "Human Male"

Used by: aurdin, barley

- **file** `head/heads/human/male`
  - authors: bluecarrot16, Benjamin K. Smith (BenCreating), Stephen Challener (Redshrike)
  - licences: OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles
  - https://opengameart.org/content/lpc-character-bases
  - notes: original head by Redshrike, tweaks by BenCreating, modular version by bluecarrot16

## legs/pants/legs_pants.json -- "Pants"

Used by: barley, drow, lymen, vivian

- **file** `legs/pants/male`
  - authors: bluecarrot16, JaidynReiman, ElizaWy, Matthew Krohn (makrohn), Johannes Sjölund (wulax), Stephen Challener (Redshrike)
  - licences: OGA-BY 3.0, GPL 3.0, CC-BY-SA 3.0
  - https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles
  - https://opengameart.org/content/lpc-medieval-fantasy-character-sprites
  - https://opengameart.org/content/lpc-expanded-pants
  - notes: original male pants by wulax, recolors and edits to v3 base by bluecarrot16, climb/jump/run/sit/emotes/revised combat by JaidynReiman based on ElizaWy's LPC Revised
- **file** `legs/pants/thin`
  - authors: bluecarrot16, JaidynReiman, ElizaWy, Joe White, Matthew Krohn (makrohn), Johannes Sjölund (wulax), Stephen Challener (Redshrike)
  - licences: OGA-BY 3.0, GPL 3.0, CC-BY-SA 3.0
  - https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles
  - https://opengameart.org/content/lpc-medieval-fantasy-character-sprites
  - http://opengameart.org/content/lpc-clothing-updates
  - https://opengameart.org/content/lpc-expanded-pants
  - notes: original male pants by wulax, edited for female by Joe White, recolors and edits to v3 base by bluecarrot16, teen legs by ElizaWy derived from base, climb/jump/run/sit/emotes/revised combat by JaidynReiman based on ElizaWy's LPC Revised

## legs/skirts/legs_skirts_plain.json -- "Plain skirt"

Used by: aurdin

- **file** `legs/skirts/plain`
  - authors: bluecarrot16, Pierre Vigier (pvigier), Johannes Sjölund (wulax), Ahmad3366, JaidynReiman
  - licences: OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/lpc-medieval-fantasy-character-sprites
  - notes: original by wulax, edited for female base by pvigier, edited for v3 base by bluecarrot16, idle & sit by Ahmad3366, color reduced & female sit/emote by JaidynReiman

## torso/armour/torso_armour_leather.json -- "Leather"

Used by: drow, vivian

- **file** `torso/armour/leather`
  - authors: Johannes Sjölund (wulax), bluecarrot16, JaidynReiman
  - licences: OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/lpc-medieval-fantasy-character-sprites
  - https://opengameart.org/content/lpc-clothing-updates
  - https://opengameart.org/content/lpc-expanded-armor
  - notes: adapted to v3 bases by bluecarrot16, reduced colors and climb/emote/jump by JaidynReiman
- **file** `torso/armour/leather/female`
  - authors: Michael Whitlock (bigbeargames), Matthew Krohn (makrohn), Johannes Sjölund (wulax), bluecarrot16, JaidynReiman
  - licences: OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/lpc-medieval-fantasy-character-sprites
  - https://opengameart.org/content/lpc-combat-armor-for-women
  - https://opengameart.org/content/lpc-clothing-updates
  - https://opengameart.org/content/lpc-expanded-armor
  - notes: recolor of torso/armour/leather/female/brown.png, adapted to v3 bases by bluecarrot16, reduced colors and climb/emote/jump by JaidynReiman

## torso/shirts/longsleeve/torso_clothes_longsleeve.json -- "Longsleeve"

Used by: aurdin, barley

- **file** `torso/clothes/longsleeve/longsleeve/male`
  - authors: JaidynReiman, Johannes Sjölund (wulax)
  - licences: OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/lpc-medieval-fantasy-character-sprites
  - http://opengameart.org/content/lpc-clothing-updates
  - https://opengameart.org/content/lpc-revised-character-basics
  - https://github.com/ElizaWy/LPC/tree/main/Characters/Clothing
  - https://opengameart.org/content/lpc-expanded-sit-run-jump-more
  - https://opengameart.org/content/lpc-expanded-simple-shirts
  - notes: original by wulax; tweaks and further recolors by bluecarrot16; cleanup and climb/jump/run/sit/emote/revised combat adapted from LPC Revised by JaidynReiman
- **file** `torso/clothes/longsleeve/longsleeve/teen`
  - authors: bluecarrot16, ElizaWy, JaidynReiman, Stephen Challener (Redshrike), Johannes Sjölund (wulax)
  - licences: OGA-BY 3.0, GPL 3.0
  - https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles
  - https://opengameart.org/content/lpc-teen-unisex-base-clothes
  - http://opengameart.org/content/lpc-clothing-updates
  - https://opengameart.org/content/lpc-revised-character-basics
  - https://github.com/ElizaWy/LPC/tree/main/Characters/Clothing
  - https://opengameart.org/content/lpc-expanded-sit-run-jump-more
  - https://opengameart.org/content/lpc-expanded-simple-shirts
  - notes: body by Redshrike, shirt by ElizaWy derived from base, edited by bluecarrot16 to v3 bases; cleanup and climb/jump/run/sit/emote/revised combat adapted from LPC Revised by JaidynReiman

## torso/torso_chainmail.json -- "Chainmail"

Used by: lymen

- **file** `torso/chainmail`
  - authors: Johannes Sjölund (wulax), Napsio (Vitruvian Studio), JaidynReiman
  - licences: OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/lpc-medieval-fantasy-character-sprites
  - notes: minor edits by bluecarrot16, reduced colors by Napsio, adjusted Male colors and Idle/Sit/Emote/Climb/Run by JaidynReiman

## torso/waist/belt_robe.json -- "Robe Belt"

Used by: aurdin

- **file** `torso/waist/belt_robe`
  - authors: Johannes Sjölund (wulax), Matthew Krohn (makrohn)
  - licences: OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/lpc-medieval-fantasy-character-sprites

## weapons/blunt/weapon_blunt_flail.json -- "Flail"

Used by: barley

- **file** `weapon/blunt/flail`
  - authors: Benjamin K. Smith (BenCreating), bluecarrot16, Sander Frenken (castelonia)
  - licences: CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/lpc-medieval-weapons

## weapons/magic/weapon_magic_simple.json -- "Simple staff"

Used by: aurdin

- **file** `weapon/magic/simple`
  - authors: bluecarrot16, Dr. Jamgo
  - licences: CC0
  - https://opengameart.org/content/lpc-simple-staff
  - notes: original by DrJamgo, hands switched and split into to layers by bluecarrot16

## weapons/ranged/weapon_ranged_crossbow.json -- "Crossbow"

Used by: drow

- **file** `weapon/ranged/crossbow`
  - authors: bluecarrot16, drjamgo@hotmail.com
  - licences: CC0
  - https://opengameart.org/content/lpc-crossbow-final
  - notes: original by drjamgo, modified for v3 character bases and split into layers by bluecarrot16

## weapons/shields/shield_round.json -- "Round Shield"

Used by: lymen

- **file** `shield/round`
  - authors: Johannes Sjölund (wulax), Michael Whitlock (bigbeargames), DarkwallLKE, Tuomo Untinen (reemax)
  - licences: OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/lpc-medieval-fantasy-character-sprites
  - https://opengameart.org/content/lpc-shields-pack

## weapons/sword/weapon_sword_dagger.json -- "Dagger"

Used by: vivian

- **file** `weapon/sword/dagger`
  - authors: bluecarrot16, Johannes Sjölund (wulax), Matthew Krohn (makrohn)
  - licences: OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/lpc-medieval-fantasy-character-sprites
  - https://opengameart.org/content/lpc-extended-weapon-animations

## weapons/sword/weapon_sword_longsword.json -- "Longsword"

Used by: lymen

- **file** `weapon/sword/longsword`
  - authors: Johannes Sjölund (wulax), bluecarrot16
  - licences: OGA-BY 3.0, CC-BY-SA 3.0
  - https://opengameart.org/content/lpc-medieval-fantasy-character-sprites
  - https://opengameart.org/content/lpc-extended-weapon-animations

## phasespider -- LPC Spider (LPC_Spiders.zip)

Used by: phasespider (sheet `spider07`, hue-shifted to violet by tools/lpc-compose.py)

- graphic artist: Stephen "Redshrike" Challener; contributor: William.Thompsonj (OGA submitter)
- licences (as listed on the OGA page, checked 2026-09-26): CC-BY 4.0, CC-BY 3.0, GPL 3.0, GPL 2.0, OGA-BY 3.0
- the page asks: "Attribute Stephen 'Redshrike' Challener as graphic artist and William.Thompsonj as contributor. If reasonable link to this page or the OGA homepage."
- https://opengameart.org/content/lpc-spider

### The 8-bit game's dwarves (09-28): `pyro_p0`, `halldor_p0`, `trooper_p0`, `brann_p0`, `hedda_p0`, `ingrith_p0`, `torvald_p0`

Composed by `tools/lpc-compose.py` (`<id>_full`), squashed to a dwarf's build by `tools/lpc-squash.py`, pixelated by `tools/pixelate.py p0`. They also use these layers credited above: `body/body.json` (brann, halldor, hedda, ingrith, pyro, torvald, trooper); `feet/boots/feet_boots_basic.json` (brann, halldor, hedda, pyro, torvald, trooper); `feet/shoes/feet_shoes_basic.json` (ingrith); `hair/long/hair_long.json` (hedda, ingrith); `hair/short/hair_messy1.json` (brann, pyro); `hair/short/hair_messy2.json` (halldor); `head/heads/human/heads_human_female.json` (hedda, ingrith); `head/heads/human/heads_human_male.json` (brann, halldor, pyro, torvald, trooper); `legs/pants/legs_pants.json` (brann, halldor, hedda, pyro, torvald, trooper); `torso/torso_chainmail.json` (hedda, trooper).

## arms/arms_armour.json -- "Armour"

Used by: brann, halldor, pyro

- **file** `arms/armour/plate/male`
  - authors: Michael Whitlock (bigbeargames), Matthew Krohn (makrohn), Johannes Sjölund (wulax), bluecarrot16, JaidynReiman
  - licences: OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/lpc-medieval-fantasy-character-sprites
  - http://opengameart.org/content/lpc-clothing-updates
  - notes: original by wulax, recolors by bigbeargames; adapted to v3 bases and further recolors by bluecarrot16, climb/emote/jump by JaidynReiman

## hair/beards/beards_beard.json -- "Basic Beard"

Used by: brann, halldor, torvald

- **file** `beards/beard/basic`
  - authors: JaidynReiman, Carlo Enrico Victoria (Nemisys)
  - licences: CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/lpc-white-beard
  - notes: Original by Nemisys, repositioning by JaidynReiman.

## hair/beards/beards_medium.json -- "Medium Beard"

Used by: trooper

- **file** `beards/beard/medium`
  - authors: ElizaWy
  - licences: OGA-BY 3.0
  - https://github.com/ElizaWy/LPC/tree/main/Characters/Hair
  - https://opengameart.org/content/lpc-expanded-sit-run-jump-more

## hair/beards/beards_winter.json -- "Winter Beard"

Used by: pyro

- **file** `beards/beard/winter`
  - authors: bluecarrot16
  - licences: CC0
  - https://opengameart.org/content/lpc-santa

## headwear/coverings/hoods/hat_hood_cloth.json -- "Hood"

Used by: torvald

- **file** `hat/cloth/hood`
  - authors: Johannes Sjölund (wulax), JaidynReiman
  - licences: OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/lpc-medieval-fantasy-character-sprites
  - https://opengameart.org/content/lpc-expanded-hats-facial-helmets
  - notes: Brown hood by Wulax, original black/white recolors by ??, mapped to idle/run/jump/revised combat by JaidynReiman, along with additional recolors.

## headwear/hats/formal/hat_formal_crown.json -- "Crown"

Used by: pyro

- **file** `hat/formal/crown`
  - authors: DarkwallLKE, Charles Sanchez (CharlesGabriel)
  - licences: CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles
  - https://opengameart.org/content/lpc-crown
  - https://opengameart.org/content/lpc-expanded-hats-facial-helmets

## headwear/helmets/helmets/hat_helmet_nasal.json -- "Nasal helm"

Used by: trooper

- **file** `hat/helmet/nasal`
  - authors: bluecarrot16
  - licences: CC-BY 3.0, CC-BY 4.0, OGA-BY 3.0, GPL 2.0, GPL 3.0
  - https://opengameart.org/content/lpc-helmets
  - https://opengameart.org/content/lpc-expanded-hats-facial-helmets

## torso/armour/torso_armour_plate.json -- "Plate"

Used by: brann, halldor, pyro

- **file** `torso/armour/plate/male`
  - authors: Napsio (Vitruvian Studio), JaidynReiman, bluecarrot16, Michael Whitlock (bigbeargames), Johannes Sjölund (wulax)
  - licences: OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/lpc-medieval-fantasy-character-sprites
  - https://opengameart.org/content/lpc-combat-armor-for-women
  - notes: original by wulax, recolor by bigbeargames, color reduced to 7 colors and adapted to v3 bases by bluecarrot16, run/jump/sit/climb/revised combat by JaidynReiman, reduced colors to 6 (based on Napsio's Vitruvian)

## torso/cape/cape_solid.json -- "Solid"

Used by: torvald

- **file** `cape/solid/fg`
  - authors: bluecarrot16, JaidynReiman
  - licences: OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/lpc-curly-hair-elven-ears-white-cape-with-blue-trim-and-more
  - https://opengameart.org/content/lpc-roman-armor
  - http://opengameart.org/content/lpc-clothing-updates
- **file** `cape/solid/bg`
  - authors: Nila122, JaidynReiman
  - licences: OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/lpc-curly-hair-elven-ears-white-cape-with-blue-trim-and-more
  - https://opengameart.org/content/lpc-roman-armor

## torso/jacket/torso_jacket_frock.json -- "Frock coat"

Used by: torvald

- **file** `torso/jacket/frock`
  - authors: bluecarrot16
  - licences: CC-BY-SA 3.0
  - https://opengameart.org/content/lpc-pirates

## torso/shirts/torso_clothes_robe.json -- "Robe"

Used by: ingrith

- **file** `torso/clothes/robe`
  - authors: Luke Mehl
  - licences: CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/female-mage-clothing-set

## weapons/blunt/weapon_blunt_mace.json -- "Mace"

Used by: halldor, hedda, ingrith, pyro, torvald, trooper

- **file** `weapon/blunt/mace`
  - authors: Johannes Sjölund (wulax), bluecarrot16
  - licences: OGA-BY 3.0, CC-BY-SA 3.0
  - https://opengameart.org/content/lpc-medieval-fantasy-character-sprites
  - https://opengameart.org/content/lpc-extended-weapon-animations

## weapons/blunt/weapon_blunt_waraxe.json -- "Waraxe"

Used by: brann

- **file** `weapon/blunt/waraxe`
  - authors: Benjamin K. Smith (BenCreating), bluecarrot16, Sander Frenken (castelonia)
  - licences: CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/lpc-medieval-weapons

### The class NPCs (09-28): `npcbarbarian_p0`, `npcbard_p0`, `npccleric_p0`, `npcdruid_p0` (Higertha's), `npcfighter_p0`, `npcmonk_p0`, `npcpaladin_p0`, `npcranger_p0`, `npcrogue_p0`, `npcsorcerer_p0`, `npcwarlock_p0`, `npcwizard_p0`

Composed by `tools/lpc-compose.py` (`npc<class>`), pixelated by `tools/pixelate.py p0` (deep16/js/classes.js `look`). They also use these layers credited above: `body/body.json` (all twelve); `head/heads/human/heads_human_male.json` (barbarian, cleric, fighter, monk, rogue, warlock); `head/heads/human/heads_human_female.json` (bard, paladin, ranger, sorcerer); `legs/pants/legs_pants.json` (barbarian, bard, cleric, fighter, monk, paladin, ranger, rogue, warlock); `feet/boots/feet_boots_basic.json` (barbarian, bard, cleric, fighter, paladin, ranger, rogue, warlock); `feet/shoes/feet_shoes_basic.json` (druid, monk, sorcerer, wizard); `hair/long/hair_long.json` (barbarian, bard, druid, sorcerer, wizard); `hair/short/hair_messy1.json` (cleric); `hair/short/hair_messy2.json` (fighter, warlock); `torso/armour/torso_armour_leather.json` (barbarian, ranger, rogue); `torso/armour/torso_armour_plate.json` (fighter, paladin); `torso/torso_chainmail.json` (cleric); `torso/shirts/longsleeve/torso_clothes_longsleeve.json` (bard, warlock); `torso/shirts/torso_clothes_robe.json` (druid, sorcerer, wizard); `torso/waist/belt_robe.json` (monk); `torso/cape/cape_solid.json` (bard, warlock); `headwear/coverings/hoods/hat_hood_cloth.json` (ranger, rogue); `weapons/blunt/weapon_blunt_mace.json` (cleric); `weapons/blunt/weapon_blunt_waraxe.json` (barbarian); `weapons/sword/weapon_sword_dagger.json` (bard, rogue, warlock); `weapons/sword/weapon_sword_longsword.json` (fighter, paladin); `weapons/shields/shield_round.json` (cleric, paladin); `weapons/magic/weapon_magic_simple.json` (wizard). And these, new with them:

## hair/bald/hair_buzzcut.json -- "Buzzcut"

Used by: npcmonk

- **file** `hair/buzzcut`
  - authors: ElizaWy
  - licences: OGA-BY 3.0
  - https://opengameart.org/content/lpc-hair

## hair/braids/hair_braid.json -- "Braid"

Used by: npcpaladin

- **file** `hair/braid`
  - authors: Nila122, ElizaWy
  - licences: OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0, GPL 2.0
  - https://opengameart.org/content/3-hairs-for-lpc
  - https://opengameart.org/content/lpc-hair

## head/heads/fantasy/heads_orc_female.json -- "Orc female"

Used by: npcdruid

- **file** `head/heads/orc/female`
  - authors: bluecarrot16, Matthew Krohn (makrohn), Marcel van de Steeg (MadMarcel), Stephen Challener (Redshrike)
  - licences: OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles
  - https://opengameart.org/content/lpc-female-orcogregoblintroll-base-walkcycle
  - https://opengameart.org/content/lpc-ladies
  - https://opengameart.org/content/lpc-character-bases
  - notes: human head adapted to orc by madmarcel, hurt/cast animations made by makrohn, headless version and tweaks by bluecarrot16

## head/heads/human/heads_human_female_elderly.json -- "Human Female Elderly"

Used by: npcwizard

- **file** `head/heads/human/female_elderly`
  - authors: Benjamin K. Smith (BenCreating), Eliza Wyatt (ElizaWy), Stephen Challener (Redshrike)
  - licences: OGA-BY 3.0, CC-BY 3.0
  - https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles
  - https://opengameart.org/content/lpc-revised-elders
  - https://opengameart.org/content/lpc-character-bases

## headwear/hats/magic/hat_magic_wizard.json -- "Wizard Hat Base"

Used by: npcwizard

- **file** `hat/magic/wizard`
  - authors: Michael Whitlock (bigbeargames), Tuomo Untinen (reemax), JaidynReiman
  - licences: CC-BY-SA 3.0, GPL 2.0, GPL 3.0
  - https://opengameart.org/content/lpc-items-and-game-effects
  - https://opengameart.org/content/lpc-pointed-hats
  - https://opengameart.org/content/lpc-expanded-hats-facial-helmets
  - notes: Original Wizard Hat and Recolors by bigbeargames and reemax; split into separate layers with new recolors by JaidynReiman

## weapons/magic/weapon_magic_gnarled.json -- "Gnarled staff"

Used by: npcdruid

- **file** `weapon/magic/gnarled`
  - authors: bluecarrot16
  - licences: OGA-BY 3.0+, GPL 3.0, CC-BY 4.0
  - https://opengameart.org/content/lpc-more-weapons

## weapons/ranged/bow/weapon_ranged_bow_normal.json -- "Normal"

Used by: npcranger

- **file** `weapon/ranged/bow/normal`
  - authors: Johannes Sjölund (wulax), Pierre Vigier (pvigier)
  - licences: OGA-BY 3.0+, GPL 3.0, CC-BY 4.0
  - https://opengameart.org/content/lpc-medieval-fantasy-character-sprites
  - https://opengameart.org/content/lpc-walk-animations-for-bows
  - notes: original by wulax, walk animations by pvigier, split into layers and tweaked for v3 character bases by bluecarrot16. pvigier has agreed to license this sheet as OGA-BY 3.0+.

### The races on the class figures (10-03): `npc<class>_dragonborn_p0` and `npc<class>_tiefling_p0` for each of the twelve classes (24 sheets)

Composed by `tools/lpc-compose.py` (`RACE_LOOKS`, `race_figure`: the class figure `npc<class>` with the race laid over it), pixelated by `tools/pixelate.py p0` (deep16/js/classes.js `classLook`). Each uses its class figure's layers credited above (the class NPCs'), but for the head and, on the dragonborn, the hair; the tiefling druid's head is `head/heads/human/heads_human_female.json` (credited above) in place of Higertha's orc head. And these, new with them:

## head/heads/reptile/heads_lizard_male.json -- "Lizard male"

Used by: npcbarbarian_dragonborn, npccleric_dragonborn, npcfighter_dragonborn, npcmonk_dragonborn, npcrogue_dragonborn, npcwarlock_dragonborn

- **file** `head/heads/lizard/male`
  - authors: bluecarrot16, Benjamin K. Smith (BenCreating), Nila122
  - licences: OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/drakes-and-lizardfolk
  - https://opengameart.org/content/lpc-character-bases
  - notes: original lizard/drake by Nila122, reworked by BenCreating, modular head and further revisions by bluecarrot16. Nila122 gave blanket permission to MedicineStorm to use Nila122's LPC assets under OGA-BY 3.0 (where original or derived only from other works under OGA-BY).

## head/heads/reptile/heads_lizard_female.json -- "Lizard female"

Used by: npcbard_dragonborn, npcdruid_dragonborn, npcpaladin_dragonborn, npcranger_dragonborn, npcsorcerer_dragonborn, npcwizard_dragonborn

- **file** `head/heads/lizard/female`
  - authors: bluecarrot16, Benjamin K. Smith (BenCreating), Nila122
  - licences: OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/drakes-and-lizardfolk
  - https://opengameart.org/content/lpc-character-bases
  - notes: original lizard/drake by Nila122, reworked by BenCreating, modular head and further revisions by bluecarrot16. Nila122 gave blanket permission to MedicineStorm to use Nila122's LPC assets under OGA-BY 3.0 (where original or derived only from other works under OGA-BY).

## head/ears/head_ears_dragon.json -- "Dragon Ears"

Used by: every npc<class>_dragonborn (all twelve)

- **file** `head/ears/dragon`
  - authors: JaidynReiman
  - licences: OGA-BY 3.0+, CC-BY 3.0+, GPL 3.0
  - https://opengameart.org/content/lpc-new-elven-ear-variants

## body/lizard/tail_lizard.json -- "Lizard tail"

Used by: every npc<class>_dragonborn and npc<class>_tiefling (all 24)

- **file** `body/tail/lizard`
  - authors: Nila122, bluecarrot16, JaidynReiman
  - licences: OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0
  - https://opengameart.org/content/drakes-and-lizardfolk
  - notes: edited for v3 bases and recolored by bluecarrot16, additional animations added by JaidynReiman

## head/appendages/head_horns_curled.json -- "Curled Horns"

Used by: every npc<class>_tiefling (all twelve)

- **file** `head/horns/curled`
  - authors: Nila122
  - licences: OGA-BY 3.0, GPL 3.0, CC-BY-SA 3.0
  - https://opengameart.org/content/lpc-lizard-headgear

## The campfire (09-28)

The four heroes' sheets (barley_p0, aurdin_p0, vivian_p0, lymen_p0) also carry the generator's `sit` animation (`tools/lpc-compose.py` `extra`), from the same layers and sheet definitions credited above (the body's credits include LPC Be Seated, https://opengameart.org/content/lpc-be-seated). The campfire scene they sit in (`js/campfire.js`) is drawn in code.
