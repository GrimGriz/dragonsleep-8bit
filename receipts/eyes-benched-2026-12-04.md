# Eyes rows answered by the benches, cut 2026-12-04

Griz, on the eyes cards: *"Other than fight moves, etc - what other 'types' of things are in the eye rows?"*; on the seat's answer -- among it, "About 75 rows (rules and plumbing) could leave the deck for bench tests. Only the ones where the question is how it looks would stay as cards." -- *"That's the build. Subagent as warranted."*

Each row below asked a question the engine answers by itself (a count, a roll, a refusal, a state after), with nothing to judge by eye, and its own `pt` or `look` names the gate mode that checks it (in `dev/check.py` ALL_MODES; GREEN in the full gate). Five Opus runners read every row and proposed these; the seat re-read each and kept four as cards that ask him to read something on screen (`eyes-coldridge-foot-1105`, `eyes-newgameasks-1103`, `eyes-mirror-hide-1103n`, `eyes-subtleempowered-1031`). Each row is here whole, as it stood in `js/eyes.js`.

## `eyes-command-caster-1202b` -- answered by the bench `command1202`

As the cleric, cast Command on the mound, the gnoll, then the bugbear: does only the bugbear obey?

```js
    'eyes-command-caster-1202b': { pri: 2, group: G2, title: 'COMMAND AND THE CASTER\'S LANGUAGE: the mound and the gnoll do not obey a Common speaker, the bugbear does (12-02, the second)', pt: 'the grid\'s rules lane, 2026-12-02 (the fixes seat, second turn; deep16/js/grimoire.js M.understands, M.tonguesOf, M.RACE_TONGUES)',
      obj: 'As the cleric, cast Command on the mound, the gnoll, then the bugbear: does only the bugbear obey?',
      kind: 'rules', asks: ['Does Command fail on the mound, which has no language?', 'Does Command fail on the gnoll, who doesn\'t understand the cleric?', 'Does the bugbear save or obey?'],
      url: 'deep16/?npc=shamblingmound,gnoll,bugbear&vs=cleric:3,fighter:3&lvl=3&fresh=1202cc',
      look: 'A LIVE DOOR, your hands. Your "1- Check SRD, it\'s probably yes": the SRD\'s Command has "no effect if the target is undead, if it doesn\'t understand your language". Now the word lands only where the target understands a tongue the caster speaks. The mound (no language): "it understands no language". The gnoll (Gnoll alone) and a human cleric (Common): "it does not understand" the cleric. The bugbear (Common, Goblin) saves or obeys. A hero speaks their race\'s tongues (Common and the race\'s own, SRD) and the druid\'s Druidic or the rogue\'s Thieves\' cant; a block that says "any two languages" is taken to know the caster\'s. NOT SEEN by me on a screen; benched (mode=command1202).' },
```

## `eyes-feast-retry-card-1201` -- answered by the bench `notes1201`

Lose the staged wave, click RETRY THE WAVE — still on her card, and does armour from the chest go on?

```js
    'eyes-feast-retry-card-1201': { pri: 2, group: G2, title: 'RETRY THE WAVE FROM HER CARD: the page comes back with Sylvia\'s bar on it; the chest says armour goes on before the wave (12-01)', pt: 'the game show lane, 2026-12-01 (deep16/js/gameshow.js RETRY, deep16/js/supplies.js; mode=notes1201) -- fresh for eyes-feast-retry-1126, broken',
      obj: 'Lose the staged wave, click RETRY THE WAVE — still on her card, and does armour from the chest go on?',
      kind: 'plumbing', asks: ['After RETRY THE WAVE, are you still on her card?', 'Is armour from the chest worn when the wave comes?'],
      url: 'deep16/?gameshow&feast&at=bowl&end=wipe&fresh=1201fr',
      look: 'Your "retry the wave kicks me out of this (i had to back arrow) - and armor \'goes on at the rest\' - so it requires the bed turn for them to use the items in the chest?", then "just a clean URL as if pasted, was no longer in sylvia\'s card". RETRY reloads the page; it now carries her card along, so her bar is still there. Armour taken from the chest before a retried wave goes on as the wave begins, with no bed turn; the chest\'s line now says "armour goes on before the wave". JUDGE: after RETRY are you still on this card, and is a hero who took armour wearing it when the wave comes?' },
```

## `eyes-mirror-wolf-1113m` -- answered by the bench `made1113`

After day nine in the Coldridge foothills, keep your spells from the mirror wolves — does a bite pull one down?

```js
    'eyes-mirror-wolf-1113m': { pri: 2, group: G2, title: 'THE MIRROR WOLF: its bite pulls down the spell you hold, on its own drawn sheet (11-13)', pt: 'the clock lane, 2026-11-13 (the makings seat; deep16/data/foes.js mirrorwolf; deep16/js/seep.js S.mirrorBite; deep16/js/world.js W.MADE)',
      obj: 'After day nine in the Coldridge foothills, keep your spells from the mirror wolves — does a bite pull one down?',
      kind: 'rules', asks: ['Does a failed save pull down the spell held?', 'Is the fighter, holding no spell, knocked prone?'],
      url: 'deep16/?madeshow&only=mirrorwolf&fresh=1113m',
      look: 'Your "choose two creatures from each random encounter list to have him mirror-make": he makes twice in the mountains, on the Doors\' table, which has only the wolf and the worg. The mirror wolf is the SRD wolf whole; where a wolf\'s bite knocks a body down, its bite knocks down the spell its prey is holding. The cleric holds Bless: the STR save pinned at 3, "pulls it down: Bless", and the cleric stays standing; pinned at 15, Bless is kept and there is no fall either; at the fighter, who holds no spell, KNOCKED PRONE as under any wolf. ITS LOOK (the cutter of the wolves, later 11-13): the art desk\'s own pages, mirrorwolf_p1 -- a grey-brown wolf with Mr. Ripples\' flecks on the brow, the shoulders and the back, the engine\'s ripple passing over it; its flecks were drawn as flat squares and read at this size as pale patches more than points (on the dream list). The pair, the rider and the name are the makings seat\'s calls. Benched (made1113); a headless still of the show looked at by the cutter.' },
```

## `eyes-mirror-worg-1113m` -- answered by the bench `made1113`

Meet the mirror worg in the Coldridge foothills before it tears out your spells — does it take the lowest slot?

```js
    'eyes-mirror-worg-1113m': { pri: 2, group: G2, title: 'THE MIRROR WORG: its bite tears out a spell slot, on its own drawn sheet (11-13)', pt: 'the clock lane, 2026-11-13 (the makings seat; deep16/data/foes.js mirrorworg; deep16/js/seep.js S.mirrorBite; deep16/js/world.js W.MADE)',
      obj: 'Meet the mirror worg in the Coldridge foothills before it tears out your spells — does it take the lowest slot?',
      kind: 'rules', asks: ['Does a failed save tear out the lowest spell slot?', 'Is the fighter, with no slots, knocked prone?'],
      url: 'deep16/?madeshow&only=mirrorworg&fresh=1113m',
      look: 'The second of the Doors\' table\'s two. The SRD worg whole; where a worg\'s bite knocks a body down, its bite tears out a spell not yet cast. At the wizard: the STR save (DC 13) pinned at 3, "tears it out: a level 1 spell slot", the LOWEST left, and the wizard stays standing; pinned at 15, every slot kept; at the fighter, who has none, KNOCKED PRONE as under any worg. It goes for whoever has magic left. ITS LOOK (the cutter of the wolves, later 11-13): the art desk\'s own pages, mirrorworg_p1 -- the redrawn worg with a starfield of violet, cyan and white points fixed in its coat, the engine\'s ripple passing over it. The makings seat\'s calls. Benched (made1113); a headless still of the bite with the ripple running looked at by the cutter.' },
```

## `eyes-races-traits-1114` -- answered by the bench `races1114`

Pocket DM: fight goblins with a level 3 halfling fighter and gnome wizard — is the halfling's natural 1 rolled again?

```js
    'eyes-races-traits-1114': { pri: 3, group: G2, title: 'THE HALFLING\'S LUCKY AND BRAVE, THE GNOME\'S CUNNING: on a made character (11-14)', pt: 'the Pocket DM and the races, 2026-11-14 (the todo-pairs seat; deep16/js/classes.js NPC.RACES; deep16/js/rules.js RU.d20, RU.save, RU.saveText; deep16/js/battle.js attack; mode=races1114)',
      obj: 'Pocket DM: fight goblins with a level 3 halfling fighter and gnome wizard — is the halfling\'s natural 1 rolled again?',
      kind: 'rules', asks: ['Is the halfling\'s natural 1 rolled again?', 'Does the halfling save against fear with advantage?', 'Does the gnome save against spells with advantage?'],
      url: 'deep16/?npc=goblin,goblin,hobgoblin&vs=fighter:3:halfling,wizard:3:gnome,cleric:3:human&lvl=3&fresh=1114rc',
      look: 'A live fight; the traits show when the dice bring them (mode=races1114 pins them). The halfling fighter: a natural 1 on an attack or a save is rolled again and the new roll kept -- the line says "lucky: a 1 rolled again"; a save against being frightened takes two dice, "advantage: brave". The gnome wizard: an INT, WIS or CHA save against a spell takes two dice, "advantage: gnome cunning". SRD 5.1\'s words, srd/01-races.md. Not built: the halfling\'s Nimbleness (moving through a bigger one\'s space), the tiefling\'s Infernal Legacy and the dragonborn\'s breath and ancestry (the races lane).' },
```

## `eyes-watcher-alone-1113m` -- answered by the bench `inn1104`

Put your keenest eye on the second watch the night the wagon comes — do only the watcher's eyes catch the tells?

```js
    'eyes-watcher-alone-1113m': { pri: 3, group: G2, title: 'THE WAGON NIGHT: the greeting\'s insights are the watcher\'s alone (level 3) (11-13)', pt: 'the inn lane, 2026-11-13 (the inn seat of 11-13, third; your "10 - yes"; deep16/js/inn.js In.readOf, In.wagonNight)',
      obj: 'Put your keenest eye on the second watch the night the wagon comes — do only the watcher\'s eyes catch the tells?',
      kind: 'rules', asks: ['Are the tells said only on the watcher\'s own portrait?', 'Does a keen watcher catch them and a dull one not?'],
      url: 'deep16/?innshow&beat=wagon&fresh=1113za',
      steps: [['halfway', 24, 16, 'the inn lady: a room, supper, to bed'], ['halfway_up', 2, 2, 'the window: your keenest eye on the second watch']],
      look: 'Your "10 - yes" (the wagon night\'s greeting reads the watcher\'s alone) and "2, 3 - keep" (the insight of those awake). The two reads as the wagon is greeted -- the traveler and Amara knowing each other, the one who is not walking like a goblin -- are now made on the WATCHER\'S own Insight and said on the watcher\'s own portrait, never by somebody asleep in the room. Put a keen hero on the second watch and they come; put a dull one there and they do not, whoever else is in the party. Benched (inn1104). NOT WATCHED by me.' },
```

## `eyes-surpriseattack-1110` -- answered by the bench `postures`

Watch a bugbear's first-round blows — does its surprise attack's 2d6 land only on a hero caught unaware?

```js
    'eyes-surpriseattack-1110': { pri: 2, group: G2, title: 'THE BUGBEAR\'S SURPRISE ATTACK BY THE SRD: the 2d6 only on one it surprised (11-10)', pt: 'the grid\'s rules, runes seat B 11-10 on his "5 - aye" (deep16/js/battle.js Battle.caught and the Surprise Attack; deep16/js/rulesshow.js surpriseAttack; mode=postures 7)',
      obj: 'Watch a bugbear\'s first-round blows — does its surprise attack\'s 2d6 land only on a hero caught unaware?',
      kind: 'rules', asks: ['Does the paladin, not surprised, take no extra 2d6?', 'Does the cleric, caught unaware, take the 2d6?'],
      url: 'deep16/?rulesshow&only=surpriseattack&fresh=1110sa',
      look: 'Round 1, the bugbear\'s morningstar pinned to hit. At the paladin (not surprised): no extra. At the cleric (caught unaware at the start): "surprise attack 2d6" on the blow. Till 11-10 it landed on every round-1 hit -- your record of 11-09, a fighter 36 to 0 in a round with nobody surprised.' },
```

## `eyes-levelthree-1103` -- answered by the bench `storyasks1103`

Reach level 3 and choose Barley's archetype and Lymen's oath at the morning — does STATUS show only what was chosen?

```js
    'eyes-levelthree-1103': { pri: 2, group: G1, title: 'Barley asked his archetype and Lymen his oath at 3, on the second game\'s level-up (11-03)', pt: 'the leveling item 13, the story party\'s classes, his RULED "Agreed, when main story character classes are built out" (content/heroes.json levels 3 choose; js/rules.js R.levelUp, R.applyPick, R.subFeats; deep16/js/classes.js R.subAsks; js/menu.js MN.openPicks; deep16/?at=three16; mode=storyasks1103) · eyes',
      obj: 'Reach level 3 and choose Barley\'s archetype and Lymen\'s oath at the morning — does STATUS show only what was chosen?',
      kind: 'rules', asks: ['Is Barley asked his archetype at level 3, nothing marked?', 'Is Lymen asked his oath?', 'Does STATUS show only what was chosen?'],
      look: 'The four at the Hex\'s doors at level 2, the evening, a level banked. Out the west gate to THE WORLD, CAMP, THE NIGHT. The morning says each is level 3, then a pick page each. BARLEY: the tab MARTIAL ARCHETYPE, nothing marked -- Champion, the Drillyard, the Threshing Floor, each with its line below. Take the Drillyard and CONFIRM: the page comes back on PLAYS with Wheel, Bind and Break Stride marked; swap one and CONFIRM ("Barley: plays ..."). (The Threshing Floor or the Champion: no second page.) LYMEN: SACRED OATH -- Oath of Devotion or the Oath of the Green Return. Aurdin\'s two spells; VIVIAN\'s archetype -- the Thief, Cutthroat, or since 11-03 the Lampwright. Then M, STATUS on Barley and Lymen: the features of the one chosen only (the Drillyard\'s set plays; the Green Return\'s GREEN AGAIN). In a fight, a Drillyard Barley has his plays on a hit, a Green Return Lymen has no SACRED WEAPON.',
      url: 'deep16/?at=three16&fresh=1103c', steps: [['silverton', 8, 6, 'the west gate: out to THE WORLD, CAMP']] },
```

## `eyes-lampwright-1103` -- answered by the bench `lampwright1103`

In the gallery's features, watch the Lampwright pin a light on a hiding goblin — does the light stop it hiding?

```js
    'eyes-lampwright-1103': { pri: 2, group: G1, title: 'The Lampwright, Vivian\'s third road: Wick-Lore, Hooded Lamp, PIN THE LIGHT, and By Her Own Light at 9 (11-03)', pt: 'the leveling, the story party\'s classes, his "1 yes" to the Lampwright before the inn (leveling-srd-by-class.md 7.2; deep16/js/features.js F.lamp, F.pinLight, F.ownLight; light.js L.levelSeen, L.levelFrom; mode=lampwright1103) · eyes',
      obj: 'In the gallery\'s features, watch the Lampwright pin a light on a hiding goblin — does the light stop it hiding?',
      kind: 'rules', asks: ['Does the pinned light stop the goblin hiding?', 'Does BY HER OWN LIGHT carry Sneak Attack with no friend beside?'],
      look: 'The FEATURES shelf, the Lampwright\'s four. WICK-LORE and HOODED LAMP are cards. PIN THE LIGHT fires its button: a mote flies to the goblin, its DEX save against the rogue\'s DC, and on a failure a small light clings to it (bright 10 ft) with the card "no hiding, nothing gained by being invisible, till Rogue\'s next turn". BY HER OWN LIGHT (a rogue of 9): the goblin pinned, no friend beside it -- her rapier\'s hit carries Sneak Attack and the line reads BY HER OWN LIGHT. Then in a game (deep16/?at=three16, the night, Vivian at 3): take the Lampwright -- her MAGIC has Light and Dancing Lights, and SKILLS has PIN THE LIGHT.',
      url: 'deep16/?gallery&shelf=features&feature=pinthelight&only=wicklore,hoodedlamp,pinthelight,byherownlight&fresh=1103f' },
```

## `eyes-grip-d8-1103n` -- answered by the bench `fights1103`

Try a shieldless fighter's longsword: grapple a goblin, then swing — is it 1d8 while held, 1d10 once let go?

```js
    'eyes-grip-d8-1103n': { pri: 3, group: G1, title: 'A grappler\'s longsword in one hand: the d8 while he holds one (11-03 night)', pt: 'the grid\'s rules, his "1 - longsword yes" (js/rules.js R.GRIPPING, R.twoHanded; deep16/js/battle.js Battle.gripFor; mode=fights1103) · eyes',
      obj: 'Try a shieldless fighter\'s longsword: grapple a goblin, then swing — is it 1d8 while held, 1d10 once let go?',
      kind: 'rules', asks: ['Is the longsword 1d8 while he holds the goblin?', 'Is it 1d10 again once he lets go?'],
      look: 'The fighter with a longsword and no shield: his attack card reads 1d10 two-handed. GRAPPLE the goblin beside him, then swing: 1d8 while he holds it. LET GO, swing again next turn: 1d10.',
      url: 'deep16/?npc=goblin&vs=~fighter.5.human..longsword_chainmail.Hands_Free&lvl=5&fresh=1103s' },
```

## `eyes-ancestor-1031` -- answered by the bench `ancestor1031`

Pocket DM: a Draconic sorcerer of 6 burns foes in its dragon's element — does the log show its affinity?

```js
    'eyes-ancestor-1031': { pri: 3, group: G1, title: 'The Draconic sorcerer\'s dragon ancestor: the SRD\'s ten on the maker\'s ANCESTOR tab (10-31)', pt: 'the leveling §8 item 10, the leveling seat, his "add the next thing in the lane as well then push" (deep16/js/classes.js NPC.DRAGONS, NPC.OPTIONS.sorcerer; deep16/js/features.js M.affinity; mode=ancestor1031) · eyes',
      obj: 'Pocket DM: a Draconic sorcerer of 6 burns foes in its dragon\'s element — does the log show its affinity?',
      kind: 'rules', asks: ['Does a save spell of its dragon\'s element add its affinity?', 'Does a spell of another element add none?'],
      look: 'THE PARTY, MAKE: a sorcerer (the Draconic Bloodline) -- the ANCESTOR tab offers the ten, each with its damage type (black acid ... white cold); none picked is red, fire, as before. A sorcerer of 6th: a spell of its dragon\'s element that asks a save adds CHA to its damage (Elemental Affinity, "+N affinity" in the log); one of another element does not.',
      url: 'deep16/?pocket&fresh=1031a' },
```

## `eyes-lands-1031` -- answered by the bench `lands1031`

Pocket DM: make an Arctic druid of 9 and cast Cone of Cold — is it always ready, not counted?

```js
    'eyes-lands-1031': { pri: 3, group: G1, title: 'The druid\'s LAND: the SRD\'s six more -- arctic, coast, desert, forest, grassland, swamp (10-31)', pt: 'the leveling §8 item 10, the leveling seat, his "Go ahead and finish the thing after these" (deep16/js/classes.js C.druid.lands, NPC.OPTIONS.druid; mode=lands1031) · eyes',
      obj: 'Pocket DM: make an Arctic druid of 9 and cast Cone of Cold — is it always ready, not counted?',
      kind: 'rules', asks: ['Is Cone of Cold always ready for the Arctic druid?', 'Is it left out of the count at THE LONG REST?'],
      look: 'THE PARTY, MAKE: a druid of 3rd or higher, the Circle of the Land -- the LAND tab offers eight: the Underdark, the Mountain and the SRD\'s Arctic, Coast, Desert, Forest, Grassland, Swamp, each with its built circle spells. Pick the Arctic at 9th: Hold Person and Cone of Cold on the MAGIC list, always ready and not counted on THE LONG REST\'s page.',
      url: 'deep16/?pocket&fresh=1031l' },
```

## `eyes-heavyflail-1031` -- answered by the bench `flail1031`

Pocket DM: give Barley Follow-Through at 4 and WIDE SWING the threshing flail — is WIDE SWING beside ATTACK?

```js
    'eyes-heavyflail-1031': { pri: 3, group: G1, title: 'Barley\'s Threshing Flail is heavy: with Follow-Through, WIDE SWING on his own ring (10-31)', pt: 'the leveling, RULED 10-31, his "threshing flails are considered heavy, magical ones too" (content/items.json threshingflail, threshingflail1, threshingflail2; deep16/js/features.js F.heavyInHand; mode=flail1031) · eyes',
      obj: 'Pocket DM: give Barley Follow-Through at 4 and WIDE SWING the threshing flail — is WIDE SWING beside ATTACK?',
      kind: 'rules', asks: ['Is WIDE SWING beside ATTACK on Barley\'s ring?'],
      look: 'THE PARTY: Barley at 4 or higher, EDIT, his 4th-level pick the feat Follow-Through (the pick no longer says his flail is not heavy). A fight: his ring shows WIDE SWING beside ATTACK; wound up, a hit is twice his proficiency more, a miss the next attack at disadvantage; a blow that drops a foe carries the rest on. The first game\'s fights are unchanged.',
      url: 'deep16/?pocket&fresh=1031t' },
```

## `eyes-seconddraft-1031` -- answered by the bench `seconddraft1031`

Rest an hour on THE WORLD and let Aurdin's Second Draft swap a spell — is it once a long rest?

```js
    'eyes-seconddraft-1031': { pri: 2, group: G1, title: 'Second Draft, the feat: after an hour\'s rest on THE WORLD, one prepared spell let go and another taken up -- once a long rest (10-31)', pt: 'the leveling §8 item 4, the leveling seat, his RULED "Second Draft next leveling session" and today\'s "let leveling do a couple of things on main" (js/rules.js R.FEATS.seconddraft, R.refresh; deep16/js/house.js H.secondDraft, the morning page\'s phase `draft`; deep16/js/world.js campCard; deep16/?at=draft16; mode=seconddraft1031) · eyes',
      obj: 'Rest an hour on THE WORLD and let Aurdin\'s Second Draft swap a spell — is it once a long rest?',
      kind: 'rules', asks: ['Does an hour\'s rest let Aurdin swap one spell?', 'Is it once a long rest?'],
      look: 'Aurdin leads at level 4 with the feat. Out by the east gate to THE WORLD, CAMP, AN HOUR: the short rest\'s lines, then the SECOND DRAFT page -- SECOND DRAFT: AURDIN, ONE SWAP; LET WHICH GO? (his day); IN PLACE OF ...? (the spells he could prepare and has not; X goes back a step); the line "Aurdin lets ... go and prepares ... in its place", the row DRAFTED. M, MAGIC shows the new day. CAMP, AN HOUR again: no page. THE NIGHT, then an hour: the page again.',
      url: 'deep16/?at=draft16&fresh=1031d' },
```

## `eyes-seconddraftpocket-1031` -- answered by the bench `seconddraft1031`

At a Pocket DM short rest, your wizard's Second Draft swaps a spell — does the next fight's MAGIC show it?

```js
    'eyes-seconddraftpocket-1031': { pri: 2, group: G1, title: 'Second Draft on the Pocket DM\'s short rest: a made caster swaps one spell of its day between rungs (10-31)', pt: 'the leveling §8 item 4, the leveling seat (deep16/js/pocket.js Pocket.drafters, draftSwap, drawDraft, the rest cards; fightWords; mode=seconddraft1031) · eyes',
      obj: 'At a Pocket DM short rest, your wizard\'s Second Draft swaps a spell — does the next fight\'s MAGIC show it?',
      kind: 'rules', asks: ['Does SECOND DRAFT come up at the short rest?', 'Does the next fight\'s MAGIC show the new spell?'],
      look: 'THE PARTY: make (or EDIT) a wizard of 4th or higher whose 4th-level pick is the feat Second Draft, and seat it. A ladder: win the first rung, TO THE CAMP, SHORT REST (SHORT REST FOR THE WICKED till 11-05) -- under the rest\'s lines, SECOND DRAFT: <NAME>. Its page: the day\'s spells ([x]: the one to let go; BACK or X a step back), then the ones it could prepare ([ ]: the one to take up); the line says the swap, the card says DRAFTED. The next rung\'s fight: MAGIC shows the new spell, not the old. The long rest for the trial: SECOND DRAFT again at the next short rest. A module\'s short rest shows it the same.',
      url: 'deep16/?pocket&fresh=1031p' },
```

## `eyes-roamrecord-1031` -- answered by the bench `familiar1031`

After a fight on the Wet, press R on the tester ladder — is that fight filed under the floor's name?

```js
    'eyes-roamrecord-1031': { pri: 2, group: G1, title: 'A fight on a floor\'s own squares in the play record: the Wet\'s, a crawler loose at its cradle, the Settling and the Keeper (10-31)', pt: 'the second game\'s house §2 item 6, the Halloween desk, his "fights on at least the wet, gulch, cloaker recording with the other fight records" (deep16/js/roam.js R.engage, R.pullIn0; deep16/js/record.js logFrom; mode=familiar1031 5) · eyes',
      obj: 'After a fight on the Wet, press R on the tester ladder — is that fight filed under the floor\'s name?',
      kind: 'plumbing', asks: ['Is the Wet\'s fight in the record file?', 'Is it named by the floor and its foes?', 'Does it hold only that fight\'s log lines?'],
      look: 'Play the Wet (or any floor) in your own game and take a fight there -- a rat on the walk, a crawler loose at its cradle, the Settling. Then the tester ladder\'s R: the file holds it beside the Gulch\'s and the cloaker\'s (they were kept already), named by the floor and its foes ("The Wet: Crawler"), with only that fight\'s log lines.',
      url: 'deep16/?at=five16&fresh=1031r' },
```

## `eyes-smallones-1030` -- answered by the bench `smallones1030`

Pocket DM: Call a wizard to Account, then let it Fire Bolt — does it answer in radiant, once a cast?

```js
    'eyes-smallones-1030': { pri: 2, group: G2, title: 'Called to Account answers a called caster\'s spells too; Hold Ground and the Deep Roots hold against a fall\'s prone; a card\'s feat word reads its prerequisite (10-30)', pt: 'the leveling lane §8 F (deep16/js/grimoire.js M.accountAnswer; deep16/js/battle.js hurt, flyFall; deep16/js/magic.js the edge; deep16/js/classes.js NPC.sheet; mode=smallones1030) · eyes',
      obj: 'Pocket DM: Call a wizard to Account, then let it Fire Bolt — does it answer in radiant, once a cast?',
      kind: 'rules', asks: ['Does the called wizard\'s spell answer in radiant?', 'Is it once a cast, however many it harms?'],
      look: 'A wizard of the Pocket DM\'s against a paladin and a fighter: on the paladin\'s turn CALLED TO ACCOUNT the wizard (it fails the WIS save, or try again). When the wizard\'s spell harms the fighter -- a Fire Bolt or a Burning Hands -- "CALLED TO ACCOUNT: ... answers for the spell n radiant", once a cast however many it harms (before, only its blows answered). Not to be seen as easily: a Drillyard fighter\'s HOLD GROUND and a Green Return paladin\'s Aura of Deep Roots now keep it off the floor under Command\'s GROVEL, a Grease, a fall over an edge and a flier brought down; and a Pocket DM card whose word names a feat the hero could not take no longer gives it.',
      url: 'deep16/?npc=wizard:5&vs=paladin:5,fighter:5&lvl=5&fresh=1030s' },
```

## `eyes-mmdark-1030` -- answered by the bench `galleries1029`

Cast Aurdin's Magic Missile at the darkness, in the cloaker's gallery and elsewhere — does only the cloaker's dark take darts?

```js
    'eyes-mmdark-1030': { pri: 2, group: G2, title: 'Magic Missile at the darkness only at the cloaker\'s egg now (10-30)', pt: 'the AI and the dark lane 10-30, his "only easter egg magic missiles" (deep16/js/magic.js M.missileDark, D.RULES.missilesAtTheDark off; mode=galleries1029) · eyes',
      obj: 'Cast Aurdin\'s Magic Missile at the darkness, in the cloaker\'s gallery and elsewhere — does only the cloaker\'s dark take darts?',
      kind: 'rules', asks: ['Does Magic Missile still take the cloaker\'s dark?', 'Elsewhere, does a square Aurdin can\'t see take no dart?'],
      look: 'Your "is aurdin able to attack all darkness (against SRD) when we really only need to let him do it to the cloaker for the easter egg?": in the deep gallery with the cloaker, Aurdin\'s Magic Missile still aims at a square he cannot see -- the darts find what is there, and the first is the cutscene. Anywhere else (the Warrens\' dark, the Galleries\' dens) a square he cannot see takes no dart: the SRD\'s darts go only at one he can see. His staff or Fire Bolt at a guessed square in the dark is the SRD\'s own, as before (at disadvantage).',
      url: 'deep16/?roam=galleries_g4&at=12,6&fresh=30b' },
```

## `eyes-goodberry-dries-1118` -- answered by the bench `finish1103`

At the night's rest give Lymen the Oath of the Green Return, cast Goodberry next day — are the leftovers dried out by morning?

```js
    'eyes-goodberry-dries-1118': { pri: 2, group: G1, title: 'GOODBERRY IN A GAME: Lymen\'s Oath of the Green Return, ten berries, dried out by the next long rest (11-18)', pt: 'the leveling, the last before the inn, his "build ... goodberry" (content/spells.json, content/items.json goodberry; deep16/js/grimoire.js E.goodberry; house.js FD.cast, H.dry; mode=finish1103) · eyes',
      obj: 'At the night\'s rest give Lymen the Oath of the Green Return, cast Goodberry next day — are the leftovers dried out by morning?',
      kind: 'rules', asks: ['Does Goodberry put ten berries in the pack?', 'Does a hurt hero eating one gain 1 HP?', 'By the next long rest\'s morning, are the leftovers dried out?'],
      url: 'deep16/?at=three16&fresh=1118gb',
      look: 'Your 11-18 "need to see what it wants to me to look at or why bother", on its old card (eyes-goodberry-1103), whose gallery door showed the cast\'s card, not the berries drying overnight. This door is Silverton at evening, the four at level 2 with a level banked: THE NIGHT, Lymen takes the Oath of the Green Return as he reaches 3; next day M, MAGIC, Lymen, GOODBERRY (always ready, a 1st-level slot): "ten berries into the pack". ITEMS: Goodberry x10 -- a hurt hero eats one, 1 HP. The next long rest\'s morning says "The goodberries have dried out." and the pack has none. In a fight the paladin\'s MAGIC casts it too, and ITEM eats one (an action).' },
```

## `eyes-patrons-maker-1125` -- answered by the bench `patrons1125`

Pocket DM: make a warlock of each patron, walk it up — does each page offer its own list, never another's?

```js
    'eyes-patrons-maker-1125': { pri: 3, group: G2, title: 'The Pocket DM\'s maker: each warlock patron its own list -- the Fiend, the Mirror, the Fae King (11-25)', pt: 'the leveling lane, 2026-11-25, his "Build the pact" and "9 - yes" (js/rules.js R.SUBCLASSES.warlock; deep16/js/classes.js NPC.SUBS, patronSpells, NPC.prepInfo; mode=pact1125, mode=patrons1125) · eyes',
      obj: 'Pocket DM: make a warlock of each patron, walk it up — does each page offer its own list, never another\'s?',
      kind: 'rules', asks: ['Does each patron\'s page offer its own spells?', 'Are the Fiend\'s fire spells kept off the other two?'],
      look: 'MAKE a character, a warlock. On THE LEVEL the patron is asked at 1, and each line now names its list: the Fiend, the Mirror *, the Pact of the Fae King *. THE FAE KING: its own first on each page -- Sleep at 1, Mirror Image at 3, Hypnotic Pattern at 5, Greater Invisibility and Phantasmal Killer at 7, Mislead at 9 (Silent Image, Suggestion, Major Image and Seeming its too, not built). THE MIRROR: Glass Whisper and Command, Mirror Image, Hypnotic Pattern, and now Greater Invisibility and Confusion at 7, Mislead and Dominate Person at 9. Neither is offered the Fiend\'s Burning Hands, Scorching Ray, Fireball, Fire Shield or Flame Strike. THE FIEND: as before, and its Blindness/Deafness at 3, Stinking Cloud at 5 and Wall of Fire at 7 offered too. Save a Fae King warlock of 6 and fight with it: each blow that lands asks GONE FROM SIGHT? while it is ready.',
      url: 'deep16/?pocket&fresh=1125p' },
```

## `eyes-answerback-once-1125` -- answered by the bench `patrons1125`

In the gallery's features, the raging barbarian answers one miss, then lets the next go — once a rage right?

```js
    'eyes-answerback-once-1125': { pri: 3, group: G2, title: 'Answer Back, the Path of the Sand\'s 6th, once a rage (11-25)', pt: 'the leveling lane, 2026-11-25, his "Answer Back seems a little strong" (deep16/js/features.js F.answerBack; mode=patrons1125) · eyes',
      obj: 'In the gallery\'s features, the raging barbarian answers one miss, then lets the next go — once a rage right?',
      kind: 'rules', asks: ['Does ANSWER BACK answer the first miss?', 'In the same rage, does the next miss go unanswered?', 'Does a new rage bring it back?'],
      look: 'Your "Answer Back seems a little strong, the other two can sit as they are", on the beefiness check: the trim it offered, the smallest reading. The FEATURES shelf, ANSWER BACK: the barbarian of the Sand rages, a fighter swings and misses and gets a blow back; the same rage, another miss, and no answer -- once a rage. A new rage (FIRST BLOOD\'s too) brings it back. Talmok is the Sand\'s, and the story\'s Talmok is 3: this is the Pocket DM\'s and the ladder\'s at 6.',
      url: 'deep16/?gallery&shelf=features&feature=answerback&only=answerback,firstblood,downinthesand&fresh=1125a' },
```

## `eyes-rustmonster-fight-1028b` -- answered by the bench `monsters1028`

Watch two rust monsters fight a fighter — do their antennae go for the greatsword first, then the mail?

```js
    'eyes-rustmonster-fight-1028b': { pri: 2, group: G2, title: 'The rust monster\'s rust for the fight, weapon first: two of them rust the fighter\'s greatsword through, then his mail (10-28, later)', pt: 'the grid\'s rules 10-28, later (deep16/js/monsterrules.js; deep16/data/foes.js; dev/bench16.js mode=monsters1028) · eyes',
      obj: 'Watch two rust monsters fight a fighter — do their antennae go for the greatsword first, then the mail?',
      kind: 'rules', asks: ['Do the antennae go for the greatsword first?', 'With his blade gone, do they go for his mail?'],
      url: 'deep16/?npc=rustmonster,rustmonster&vs=fighter,cleric&lvl=2&watch&seed=22&fresh=3',
      look: 'His "yeah, we\'re leaving out wear, but should probably also let rust destroy stuff during the fight the way we did the ooze?" and "Weapon first" (10-28), built. Two rust monsters on the class floor, the dice pinned (seed 22): their ANTENNAE go for the weapon swinging at them -- the fighter\'s greatsword -- not his armour. R2 his blade rusts each time it hits one (Rust Metal, -1, -2) and an antennae touch makes it -3; R3 two more touches, -4, and it RUSTS THROUGH AND CRUMBLES -- \'gone: fists now\'. R4 he punches; with no weapon in his hands the antennae go for his chain mail (-1 AC, \'for the fight; destroyed at AC 10\'). Every card says \'for the fight\': nothing of it is on his sheet after, and the next fight his mail is whole; the greatsword, rusted through, is gone off the sheet as the gray ooze\'s eaten-through is. Its Antennae row plays as they reach (cut 10-28, f903094).' },
```

## `eyes-ankheg-grip-1028` -- answered by the bench `monsters1028`

Watch an ankheg seize the fighter in its bite — does it bite only the one it holds, with advantage?

```js
    'eyes-ankheg-grip-1028': { pri: 2, group: G2, title: 'The ankheg\'s held bite: it grapples the fighter and bites only him, with advantage; its AC 11 on its back (10-28)', pt: 'the grid\'s rules 10-28 (deep16/js/monsterrules.js; deep16/data/foes.js; dev/bench16.js mode=monsters1028) · eyes',
      obj: 'Watch an ankheg seize the fighter in its bite — does it bite only the one it holds, with advantage?',
      kind: 'rules', asks: ['Does the ankheg bite only the one it holds?', 'Does its bite on the held one roll with advantage?'],
      url: 'deep16/?npc=ankheg&vs=fighter,wizard&lvl=2&watch&seed=1&fresh=1',
      look: 'His "what made me think my response to 4" (10-28), the rest of the ankheg by its block. Seed 1: R2 its bite has the fighter -- GRAPPLED (escape DC 13); R3 it bites him again with advantage, the card reads \'adv: its grip\' (two dice, the higher kept), and he goes down; it falls the same round. While it holds one it can bite no one else (a bite at another says so and lands nothing) and takes no opportunity bite. Prone, its AC is 11 (benched; a shove or a fall puts it there).' },
```

## `eyes-soldiering-pike-1120` -- answered by the bench `pikerank1120`

In the gallery, the piker strikes past its own shield wall — does the blow read with no cover?

```js
    'eyes-soldiering-pike-1120': { pri: 2, group: G2, title: 'Soldiering\'s pike rank: a pike strikes 10 ft through a set shield wall with no cover on its target (11-20)', pt: 'the leveling, the formation training -- his "2 pikes only no attack penalty, but let other pole-arms work with cover penalty" (deep16/js/features.js F.pikeThrough, grid.js G.los; modes wallcover1120, pikerank1120) · eyes',
      obj: 'In the gallery, the piker strikes past its own shield wall — does the blow read with no cover?',
      kind: 'rules', asks: ['Does the pike\'s blow past the shield wall take no cover?'],
      look: 'The FEATURES shelf, Soldiering: the Pike Rank. Two trained fighters set shields in front of the piker; the foe stands beyond them, 10 ft from the pike. The pike\'s blow line reads "vs AC" with no "+5 cover" -- a glaive there would take +5 (the wall\'s three-quarters). The blow plays the fighter\'s ordinary attack row.',
      url: 'deep16/?gallery&shelf=features&feature=soldiering_pike&only=soldiering_wheel,soldiering_wall,soldiering_pike&lvl=3&fresh=1120p' },
```

## `eyes-garrison-saves-1125b` -- answered by the bench `grid1125b`

Watch the clerics' Sacred Flame on the Pike Trooper -- does his save roll one d20, not two?

```js
    'eyes-garrison-saves-1125b': { pri: 3, group: G2, title: 'THE GARRISON\'S DWARVEN RESILIENCE: one d20 against a spell, two against poison (11-25, the door re-seeded)', pt: 'the bestiary lane, 2026-11-22 (the grid seat grid-1125b; deep16/data/foes.js poisonAdv on the seven garrison rows, js/traits.js; modes grid1125b, garrison1112; the door re-seeded by the seat ambush-1125, mode ambush1125 8) -- his "43 - yes"',
      obj: 'Watch the clerics\' Sacred Flame on the Pike Trooper -- does his save roll one d20, not two?',
      kind: 'rules', asks: ['Does the Pike Trooper\'s save against Sacred Flame roll one d20?'],
      url: 'deep16/?npc=trooper,trooper,trooperxbow,trooperpike&vs=cleric:3,wizard:3,cleric:3&lvl=3&watch&seed=2&fresh=1202gs2', // (seed 2 since 12-02: the wall AI's changes moved the dice, dev/bench16.js mode=ambush1125 check 8; 4 till then)
      look: 'A SHOW (watched, seed 2). The garrison\'s seven rows (the gate watch, the trooper, the pike, crossbow and file leader, the drill-sergeant, the road patrol) carried the duergar\'s Resilience, advantage on every spell save: in your BUGBEAR AMBUSH that was all 21 of the party\'s save spells on them. Now Dwarven Resilience, as the 11-12 seat meant: advantage against poison only, the poison resistance kept. Round one: "SACRED FLAME on the Pike Trooper ... The Pike Trooper: d20 13 +1 = 14 saved" -- one die, where it read [a,b]. The duergar keeps his own.' },
```

## `eyes-venn-stitch-1126` -- answered by the bench `town1126`

Bring a hero down at 0 to Venn the barber — STITCH, 2 sp each, and up at 1 HP?

```js
    'eyes-venn-stitch-1126': { pri: 2, group: G2, title: 'VENN STITCHES THE DOWNED up at 1 HP, 2 sp a hero, out of a fight (11-26)', pt: 'the second game\'s house lane, 2026-11-22 townsfolk claims item 5 (deep16/js/counter.js C.SCRIPTS.barber; mode=town1126 D3) · eyes',
      obj: 'Bring a hero down at 0 to Venn the barber — STITCH, 2 sp each, and up at 1 HP?',
      kind: 'rules', asks: ['Does STITCH cost 2 silver for each hero down?', 'Is each one stitched up at 1 HP?'],
      look: 'Your "Approve Venn lean": his word (now "Two silver a stitch, and I don\'t write it down"), then with one of the party down at 0, "Down, are they? I can stitch that..." and STITCH / LEAVE; each one down up at 1 hit point, an hour on the clock. Nobody down: his word alone. At dusk he is at the Hex\'s door and says the evening\'s word first.',
      url: 'deep16/?roam=silverton&hour=10&lvl=3&fresh=1126v' },
```

## `eyes-warrens-odds-1126` -- answered by the bench `town1126`

Carry a lit light through Mouth One, and walk the Glowseep with Ned's Page pinned — more of the night crew, more snakes?

```js
    'eyes-warrens-odds-1126': { pri: 3, group: G2, title: 'THE MOUTHS\' BANDITS COME FOR A LAMP; MORE SNAKES ON NED\'S PAGE (11-26)', pt: 'the Warrens lane, 2026-11-22 (deep16/js/mines.js M.weighFor; mode=town1126 F3) · eyes',
      obj: 'Carry a lit light through Mouth One, and walk the Glowseep with Ned\'s Page pinned — more of the night crew, more snakes?',
      kind: 'rules', asks: ['With a light lit, do more night-crew fights come?', 'With Ned\'s Page pinned, do more snakes come?'],
      look: 'Your "increase bandit random encounter in 1 & 6 when party is carrying lamp" and "up the snake % ... when you have the ned\'s page journal pinned (by 15% or so)". The abandoned workings: the night crew is 17% of fights in the dark, 38% with a light lit (a torch counts). The Glowseep: snakes 15% to 30% by day, 10% to 25% by night, while the page is pinned. Dice: the change shows over several fights, not one.',
      url: 'deep16/?roam=warrens_c&lvl=3&fresh=1126m' },
```
