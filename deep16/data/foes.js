/* DEEP16 â€” the POC's three foes (RULED 09-26d, Griz: "agreed" -- two drow and a phase spider).
   The phase spider is the SRD 5.1 block as written. The drow are the dwarven expansion's own Drow Blade-Captain
   (content/monsters.json `drowcaptain`: game-original from SRD pieces, CR 5) given the SRD drow's hand crossbow and
   Faerie Fire -- a plain SRD drow (13 HP) falls in one round to four heroes at level 9 and would test nothing.
   PROPOSED by the code seat for the POC; fold to invented.json when the branch merges. */
'use strict';
(window.D16 = window.D16 || {}).FOES = {
  drow: {
    name: 'Drow Captain', type: 'humanoid', sheet: 'drow_p0', cr: '5', ac: 18, hp: 71, speed: 30, size: 1, reach: 5, darkvision: 120,
    abil: { str: 13, dex: 18, con: 14, int: 11, wis: 13, cha: 12 }, init: 4, perception: 14, stealth: 7,
    saves: { str: 1, dex: 4, con: 2, int: 0, wis: 1, cha: 1 },
    attacks: {
      shortsword: { name: 'Shortsword', atk: 7, dice: '1d6', mod: 4, type: 'piercing', extra: '2d6', extraType: 'poison', reach: 5 },
      crossbow: { name: 'Hand Crossbow', atk: 7, dice: '1d6', mod: 4, type: 'piercing', range: [30, 120], ranged: true, poison: { dc: 13 } }
    },
    multi: 2, faerieFire: { dc: 12, range: 60, cube: 4 }, darkness: { r: 15, range: 60, chance: 0.3 }, lightSensitive: true, fey: true, // (innate Darkness once on the 8-bit's chance; sunlight sensitivity: crossed 09-28; fey: Fey Ancestry, no magic puts it to sleep -- 10-06, Eyebite could)
    src: 'content/monsters.json drowcaptain (game-original, CR 5) + SRD 5.1 Drow (hand crossbow, poison, Faerie Fire) -- SENSES (ours, 11-10): Stealth +7, because drow are Stealth-proficient as the SRD Drow (+4): DEX +4, proficiency +3 at CR 5; passive Perception 14, because Perception-proficient as the SRD Drow: 10 + WIS +1 + 3'
  },
  phasespider: {
    name: 'Phase Spider', type: 'monstrosity', sheet: 'phasespider_p1', cr: '3', ac: 13, hp: 32, speed: 30, climbs: 30, size: 2, reach: 5, darkvision: 60,
    abil: { str: 15, dex: 15, con: 12, int: 6, wis: 10, cha: 6 }, init: 2, perception: 10, stealth: 6,
    saves: { str: 2, dex: 2, con: 1, int: -2, wis: 0, cha: -2 },
    attacks: {
      bite: { name: 'Bite', atk: 4, dice: '1d10', mod: 2, type: 'piercing', reach: 5, save: { ab: 'con', dc: 11, dice: '4d8', type: 'poison', half: true, zero: true } }
    },
    multi: 1, jaunt: true, spiderClimb: true, // (SRD 5.1 Phase Spider, Spider Climb -- flagged 12-08, art 118: the hold no blow shakes off a face, the giant spider's)
    src: 'SRD 5.1 Phase Spider (Ethereal Jaunt as a bonus action; bite with a DC 11 CON poison save)'
  },
  // the second wave (Griz, 09-27: "adding a new monster to appear when these ones go down (your choice monster!)"):
  // when the gallery goes still a cocoon on the far wall splits and a drider drops out. The SRD 5.1 block as written;
  // its look is its own pipeline-1 sheet (09-27, the Cowork seat): the drow's upper half rendered on the spider's body in
  // Blender -- tools/deep16-figures.json 'drider' (a rider block), rendered by tools/render-sprites.py. The old composite
  // (sheet + rider drawn in JS) still works: set rider: 'drow_p0' and sheet: 'phasespider_p1' to get it back.
  drider: {
    name: 'Drider', type: 'monstrosity', sheet: 'drider_p1', cr: '6', ac: 19, hp: 123, speed: 30, climbs: 30, size: 2, reach: 5, darkvision: 120,
    abil: { str: 16, dex: 16, con: 18, int: 13, wis: 14, cha: 12 }, init: 3, perception: 15, stealth: 9,
    saves: { str: 3, dex: 3, con: 4, int: 1, wis: 2, cha: 1 },
    attacks: {
      longsword: { name: 'Longsword', atk: 6, dice: '1d8', mod: 3, type: 'slashing', reach: 5 },
      bite: { name: 'Bite', atk: 6, dice: '1d4', mod: 0, type: 'piercing', extra: '2d8', extraType: 'poison', reach: 5 },
      longbow: { name: 'Longbow', atk: 6, dice: '1d8', mod: 3, type: 'piercing', range: [150, 600], ranged: true, extra: '1d8', extraType: 'poison' }
    },
    multi: 3, faerieFire: { dc: 13, range: 60, cube: 4 }, fey: true, webWalker: true,
    src: 'SRD 5.1 Drider (CR 6): three attacks, longsword or longbow, one of them may be the bite; Faerie Fire 1/day (DC 13); Fey Ancestry (no magical sleep); Web Walker'
  },

  // ------------------------------------------------------------------ the bestiary's first five (09-27, the Cowork seat, on Griz's "proceed with 4"):
  // SRD 5.1 blocks as written, sheets from pipeline 1 (KayKit Skeletons; Quaternius packs). They fight by js/ai.js brute():
  // close on the nearest hero, then the routine in `multi` (a list of attack names, or a count of the first attack).
  // Fields the engine does not read yet are kept as data and named in `todo`, so the next seat sees the gap, not a silent stub.
  giantrat: {
    name: 'Giant Rat', type: 'beast', sheet: 'giantrat_p1', cr: '1/8', ac: 12, hp: 7, speed: 30, size: 1, reach: 5, darkvision: 60,
    abil: { str: 7, dex: 15, con: 11, int: 2, wis: 10, cha: 4 }, init: 2, perception: 10,
    saves: { str: -2, dex: 2, con: 0, int: -4, wis: 0, cha: -3 },
    attacks: { bite: { name: 'Bite', atk: 4, dice: '1d4', mod: 2, type: 'piercing', reach: 5 } },
    multi: 1, packTactics: true,
    src: 'SRD 5.1 Giant Rat (CR 1/8); content/monsters.json giantrat. Pack Tactics is read (rules.js edges, 09-27)'
  },
  giantspider: {
    name: 'Giant Spider', type: 'beast', sheet: 'giantspider_p1', cr: '1', ac: 14, hp: 26, speed: 30, climbs: 30, size: 2, reach: 5, darkvision: 60, blindsight: 10,
    abil: { str: 14, dex: 16, con: 12, int: 2, wis: 11, cha: 4 }, init: 3, perception: 10, stealth: 7,
    saves: { str: 2, dex: 3, con: 1, int: -4, wis: 0, cha: -3 },
    attacks: {
      bite: { name: 'Bite', atk: 5, dice: '1d8', mod: 3, type: 'piercing', reach: 5, save: { ab: 'con', dc: 11, dice: '2d8', type: 'poison', half: true, zero: true } }
    },
    multi: 1, web: { atk: 5, range: [30, 60], dc: 12, recharge: 5 }, webWalker: true, webSense: true, spiderClimb: true,
    src: 'SRD 5.1 Giant Spider (CR 1); content/monsters.json giantspider. Web is read (09-27, ai.js webShot): a ranged attack, restrained, escape DC 12, recharge 5-6. Spider Climb (10-05 night): the climb speed up or down any face with no check, and (ours) no blow shakes it off the face -- battle.js hurt; a push still does. Web Walker: grid.js stepCost, a web never slows it. The SRD gives it no faster climb on a web: Griz\'s "spider spiderclimb faster on web per SRD" read as these two traits, the seat\'s read'
  },
  // ------------------------------------------------------------------ the 8-bit game's bosses, set pieces for the ladder (09-27, the ladder seat)
  // The braiding ettercap of Web Gulch (events.js S.ettercap: it fights beside a giant spider). SRD 5.1 as written; its
  // Web in the SRD's form (a ranged attack, where the 8-bit game rolls a DEX save).
  ettercap: {
    name: 'Ettercap', type: 'monstrosity', sheet: 'ettercap_p2', cr: '2', ac: 13, hp: 44, speed: 30, climbs: 30, size: 1, reach: 5, darkvision: 60,
    abil: { str: 14, dex: 15, con: 13, int: 7, wis: 12, cha: 8 }, init: 2, perception: 13, stealth: 4,
    saves: { str: 2, dex: 2, con: 1, int: -2, wis: 1, cha: -1 },
    attacks: {
      bite: { name: 'Bite', atk: 4, dice: '1d8', mod: 2, type: 'piercing', extra: '1d8', extraType: 'poison', reach: 5, poison: { dc: 11, repeat: true } },
      claws: { name: 'Claws', atk: 4, dice: '2d4', mod: 2, type: 'slashing', reach: 5 }
    },
    multi: ['bite', 'claws'], web: { atk: 4, range: [30, 60], dc: 11, recharge: 5 }, webWalker: true, webSense: true, spiderClimb: true, // (SRD 5.1 Ettercap, Spider Climb -- flagged 12-08, art 118)
    src: 'SRD 5.1 Ettercap (CR 2); content/monsters.json ettercap (wiki/web-gulch.md, the braiding ettercap). Spider Climb read as its climb speed (`climbs`): up and down any cliff on a map that lets them be climbed, at no extra cost and with no check -- 10-04'
  },
  // The landlord of the Warrens' deepest pool (events.js: "It rises from its pool... It will not leave the water").
  // SRD 5.1 Otyugh as the 8-bit game has it (no disease, no stench): bite and two tentacles, a tentacle grips (up to two),
  // and on half its turns it slams what it holds (CON 14, 2d6+3, stunned). bound '~': it keeps to its pool, not slowed there.
  otyugh: {
    name: 'Otyugh', type: 'aberration', sheet: 'otyugh_p2', cr: '5', ac: 14, hp: 114, speed: 30, size: 2, reach: 5, darkvision: 120,
    abil: { str: 16, dex: 11, con: 19, int: 6, wis: 13, cha: 6 }, init: 0, perception: 11,
    saves: { str: 3, dex: 0, con: 7, int: -2, wis: 1, cha: -2 },
    attacks: {
      bite: { name: 'Bite', atk: 6, dice: '2d8', mod: 3, type: 'piercing', reach: 5 },
      tentacle: { name: 'Tentacle', atk: 6, dice: '1d8', mod: 3, type: 'bludgeoning', extra: '1d8', extraType: 'piercing', reach: 10, grapple: { dc: 13, max: 2, size: 'M' } }
    },
    multi: ['tentacle', 'tentacle', 'bite'], slam: { dc: 14, dice: '2d6+3', chance: 0.5 }, bound: '~',
    src: 'SRD 5.1 Otyugh (CR 5); content/monsters.json otyugh (the landlord, wiki/the-warrens.md). Tentacle reach 10 ft (SRD); the bite\'s disease and the telepathy left off, as in the 8-bit game'
  },
  wolf: {
    name: 'Wolf', type: 'beast', sheet: 'wolf_p1', cr: '1/4', ac: 13, hp: 11, speed: 40, size: 1, reach: 5,
    abil: { str: 12, dex: 15, con: 12, int: 3, wis: 12, cha: 6 }, init: 2, perception: 13, stealth: 4,
    saves: { str: 1, dex: 2, con: 1, int: -4, wis: 1, cha: -2 },
    attacks: { bite: { name: 'Bite', atk: 4, dice: '2d4', mod: 2, type: 'piercing', reach: 5, prone: 11 } },
    multi: 1, packTactics: true,
    src: 'SRD 5.1 Wolf (CR 1/4); content/monsters.json wolf. Pack Tactics is read; the bite\'s knockdown (STR 11, prone) is read (09-27)'
  },
  skeleton: {
    // (two drawn looks of one block, 11-26 -- Griz: "two skeletons (randomly assigned when skeletons call for combat - i had it make two variants)": the art desk's ART-170,
    //  the Helmed Swordsman and the Bare-Skulled Bowman; `looks`, one picked by the fight's dice each time one is made with no `sheet` of its own -- js/battle.js
    //  Battle.lookOf. `sheet` is the one a shelf or a list shows. skeleton_p1, the KayKit render, retired: no block wears it)
    name: 'Skeleton', type: 'undead', sheet: 'skeleton_helmed_p2', looks: ['skeleton_helmed_p2', 'skeleton_bare_p2'], cr: '1/4', ac: 13, hp: 13, speed: 30, size: 1, reach: 5, darkvision: 60,
    abil: { str: 10, dex: 14, con: 15, int: 6, wis: 8, cha: 5 }, init: 2, perception: 9,
    saves: { str: 0, dex: 2, con: 2, int: -2, wis: -1, cha: -3 },
    attacks: {
      shortsword: { name: 'Shortsword', atk: 4, dice: '1d6', mod: 2, type: 'piercing', reach: 5 },
      shortbow: { name: 'Shortbow', atk: 4, dice: '1d6', mod: 2, type: 'piercing', range: [80, 320], ranged: true }
    },
    multi: 1, vulnerable: ['bludgeoning'], immune: ['poison'], condImmune: ['poisoned', 'exhaustion'],
    src: 'SRD 5.1 Skeleton (CR 1/4): armor scraps AC 13, shortsword and shortbow drawn on both its looks (ART-170, 11-26), shortbow +4 1d6+2 80/320 (loosed when nothing is in reach: ai.js volley; 10-02 runner). Vulnerable and immune are read (battle.js typed(), 09-27); condition immunities poisoned and exhaustion (SRD 5.1, 10-02 runner)'
  },
  troll: {
    name: 'Troll', type: 'giant', sheet: 'troll_p1', cr: '5', ac: 15, hp: 84, speed: 30, climbs: 15, size: 2, reach: 5, darkvision: 60, // (climbs 15 since 10-05, Griz: "1 and 2" -- three turns up the Edifice's 45 ft, not five; before that 10: ours, not the SRD's -- it digs its claws into the stone, 10 ft a turn, and clings; Griz, 10-04 night: "a slow climb speed, like they're forcefully digging their way into the walls")
    abil: { str: 18, dex: 13, con: 20, int: 7, wis: 9, cha: 7 }, init: 1, perception: 12,
    saves: { str: 4, dex: 1, con: 5, int: -2, wis: -1, cha: -2 },
    attacks: {
      bite: { name: 'Bite', atk: 7, dice: '1d6', mod: 4, type: 'piercing', reach: 5 },
      claw: { name: 'Claw', atk: 7, dice: '2d6', mod: 4, type: 'slashing', reach: 5 }
    },
    multi: ['bite', 'claw', 'claw'], regen: 10,
    src: 'SRD 5.1 Troll (CR 5): Multiattack bite + two claws; Regeneration 10 at the start of its turn unless it took fire or acid since its last (read by brute(): battle.hurt marks u.burned)'
  },
  // THE VAMPIRE SPAWN (2026-12-09, the cutter seat cut-spawn-1209, on the lanes desk's brief and Griz's "start cutters for the inbox (sonnets seem fine at it)" -- art-wanted 122):
  // the SRD 5.1 Vampire Spawn (srd/monsters/v.md), built from what the engine plays today and no new system. BUILT: the block (AC 15, 82 HP, speed 30, the six scores, Dex +6 and
  // Wis +3 saves, Stealth +6, passive 13, darkvision 60, CR 5); resistance to necrotic and to nonmagical blades; Spider Climb (climbs 30 and the no-shake-off flag as the giant
  // spider's); the Multiattack's two attacks -- the Claws' grapple (`grab`: +6, no damage, escape DC 13, grappled only), then the Bite +6 1d6+3 piercing and 2d6 necrotic on the one it holds;
  // and the Claws +6 2d4+3 in place of either that has no one to take (`instead`, js/ai.js: 12-21, the SRD's "Instead of dealing damage, the vampire can grapple the target" and "two
  // attacks, only one of which can be a bite attack" -- till then its one hit did both, and a miss lost the second attack). NOT BUILT, for the lane: Regeneration (the
  // engine's `regen` is the troll's -- fire or acid stops it and it rises at 0; the SRD's is radiant or holy water and it does not rise), Sunlight Hypersensitivity, Harmed by Running
  // Water, Forbiddance, Stake to the Heart, the Bite's hit-point-maximum drain and
  // the heal for the same (its 2d6 necrotic is plain damage), the Bite's "willing, grappled, incapacitated or restrained" reading beyond the hold. A Pocket DM addition: IN NO FIGHT, ON NO TABLE.
  vampirespawn: {
    name: 'Vampire Spawn', type: 'undead', sheet: 'vampirespawn_p1', cr: '5', ac: 15, hp: 82, speed: 30, climbs: 30, size: 1, reach: 5, darkvision: 60,
    abil: { str: 16, dex: 16, con: 16, int: 11, wis: 10, cha: 12 }, init: 3, perception: 13, stealth: 6,
    saves: { str: 3, dex: 6, con: 3, int: 0, wis: 3, cha: 1 },
    attacks: {
      claws: { name: 'Claws', atk: 6, dice: '2d4', mod: 3, type: 'slashing', reach: 5, row: 'attack' },
      grab: { name: 'Grapple', atk: 6, dice: '1d1', mod: -1, type: 'slashing', reach: 5, row: 'grab', holdOnly: true, instead: 'claws', grapple: { dc: 13, max: 1, size: 'L', only: true } }, // (the Claws' grapple "instead of dealing damage": 1d1 - 1 = 0, as the vampire's)
      bite: { name: 'Bite', atk: 6, dice: '1d6', mod: 3, type: 'piercing', extra: '2d6', extraType: 'necrotic', reach: 5, row: 'bite', needsHeld: true, instead: 'claws' }
    },
    multi: ['grab', 'bite'], resist: ['necrotic', 'mundane'], spiderClimb: true,
    src: 'SRD 5.1 Vampire Spawn (CR 5, 1,800 XP; Medium undead, neutral evil; AC 15 natural armor, 82 HP (11d8+33), speed 30; STR 16 DEX 16 CON 16 INT 11 WIS 10 CHA 12; saves Dex +6, Wis +3; Perception +3, Stealth +6, passive 13; darkvision 60; resists necrotic and bludgeoning, piercing and slashing from nonmagical attacks): Multiattack, two attacks, only one a Bite; Claws +6, 2d4+3 slashing, or a grapple instead of the damage (escape DC 13); Bite +6, 1d6+3 piercing and 2d6 necrotic; Spider Climb. The sheet the art desk\'s (2026-12-09, tools/vampirespawn-sheet.py vampirespawn_p1), its Burn and Cling rows laid and not played; Regeneration, the Weaknesses and the Bite\'s drain not built (the comment above)'
  },

  // ------------------------------------------------------------------ the expansion's set pieces (09-27, the ladder seat): content/monsters.json's
  // numbers as the 8-bit game has them; sizes and speeds from the SRD (the 8-bit blocks carry none)
  // the nest (deep.js S.brood): the one that bred the phase spiders. Huge (the Cowork seat's map: the spider at 3 squares)
  broodmother: {
    name: 'Broodmother', type: 'monstrosity', sheet: 'broodmother_p1', cr: '6', ac: 15, hp: 120, speed: 30, size: 3, reach: 5, darkvision: 60,
    abil: { str: 19, dex: 15, con: 16, int: 7, wis: 12, cha: 6 }, init: 2, perception: 11, stealth: 8,
    saves: { str: 4, dex: 2, con: 3, int: -2, wis: 1, cha: -2 },
    attacks: {
      bite: { name: 'Bite', atk: 7, dice: '2d10', mod: 4, type: 'piercing', reach: 5, save: { ab: 'con', dc: 14, dice: '6d8', type: 'poison', half: true } }
    },
    multi: ['bite', 'bite'], web: { atk: 7, range: [30, 60], dc: 14, recharge: 5 }, webWalker: true, jaunt: { rounds: 4, text: 'folds herself into the rock.' },
    src: 'content/monsters.json broodmother (game-original from the SRD 5.1 Phase Spider at CR 6); its Web in the SRD\'s attack form; the jaunt when bloodied, once, four turns in the rock, out beside the weakest (js/traits.js, 09-28) -- SENSES (ours, 11-10): Stealth +8, because kin to the Phase Spider, whose Stealth is expertise (+6 at CR 3): DEX +2, proficiency +3 twice; passive Perception 11, because 10 + WIS +1, as the Phase Spider, no Perception skill'
  },
  // the cut seal camp (deep.js S.cutSeal): budgeted hard for four at 5
  bugbearchief: {
    name: 'Bugbear Chief', type: 'humanoid', sheet: 'bugbearchief_p2', cr: '3', ac: 17, hp: 65, speed: 30, size: 1, reach: 5, darkvision: 60,
    abil: { str: 17, dex: 14, con: 14, int: 11, wis: 12, cha: 11 }, init: 2, perception: 11,
    saves: { str: 3, dex: 2, con: 2, int: 0, wis: 1, cha: 0 },
    attacks: { morningstar: { name: 'Morningstar', atk: 5, dice: '2d8', mod: 3, type: 'piercing', reach: 5 } },
    multi: ['morningstar', 'morningstar'], surprise: '2d6', stealth: 6,
    src: 'content/monsters.json bugbearchief (game-original from SRD 5.1 pieces: the Bugbear, two attacks, its Stealth +6); Surprise Attack by the SRD since 11-10 (+2d6 on a hit in round 1 at one it surprised: battle.js Battle.caught; till then the 8-bit game\'s reading, every round-1 hit) -- SENSES (ours, 11-10): Stealth +6, because the SRD Bugbear Stealth, expertise, its kind: DEX +2, proficiency +2 twice; passive Perception 11, because 10 + WIS +1, as the Bugbear'
  },
  hobsergeant: {
    name: 'Hobgoblin Sergeant', type: 'humanoid', sheet: 'hobsergeant_p2', cr: '3', ac: 18, metalArmor: 'chain mail', shield: true, hp: 39, speed: 30, size: 1, reach: 5, darkvision: 60,
    abil: { str: 15, dex: 14, con: 14, int: 12, wis: 10, cha: 13 }, init: 2, perception: 10,
    saves: { str: 2, dex: 2, con: 2, int: 1, wis: 0, cha: 1 },
    attacks: { longsword: { name: 'Longsword', atk: 5, dice: '1d8', mod: 2, type: 'slashing', reach: 5 } },
    multi: ['longsword', 'longsword'], martial: '2d6',
    src: 'content/monsters.json hobsergeant (game-original from SRD 5.1 pieces: the Hobgoblin and the Veteran); Martial Advantage -- SENSES (ours, 11-10): Stealth none, its DEX check (+2), because a drilled soldier of Hobgoblin and Veteran pieces, neither stealthy; passive Perception 10, because 10 + WIS +0'
  },
  hobgoblin: {
    name: 'Hobgoblin', type: 'humanoid', sheet: 'hobgoblin_p2', cr: '1/2', ac: 18, metalArmor: 'chain mail', shield: true, hp: 11, speed: 30, size: 1, reach: 5, darkvision: 60,
    abil: { str: 13, dex: 12, con: 12, int: 10, wis: 10, cha: 9 }, init: 1, perception: 10,
    saves: { str: 1, dex: 1, con: 1, int: 0, wis: 0, cha: -1 },
    attacks: {
      longsword: { name: 'Longsword', atk: 3, dice: '1d8', mod: 1, type: 'slashing', reach: 5 },
      longbow: { name: 'Longbow', atk: 3, dice: '1d8', mod: 1, type: 'piercing', range: [150, 600], ranged: true }
    },
    multi: 1, martial: '2d6',
    src: 'SRD 5.1 Hobgoblin (CR 1/2): longsword, Martial Advantage; the longbow +3 1d8+1 150/600 (the 8-bit game left it off; SRD 5.1, loosed when nothing is in reach: ai.js volley; 10-02 runner); content/monsters.json hobgoblin'
  },
  worg: {
    name: 'Worg', type: 'monstrosity', sheet: 'worg_p1', cr: '1/2', ac: 13, hp: 26, speed: 50, size: 2, reach: 5, darkvision: 60,
    abil: { str: 16, dex: 13, con: 13, int: 7, wis: 11, cha: 8 }, init: 1, perception: 14,
    saves: { str: 3, dex: 1, con: 1, int: -2, wis: 0, cha: -1 },
    attacks: { bite: { name: 'Bite', atk: 5, dice: '2d6', mod: 3, type: 'piercing', reach: 5, prone: 13 } },
    multi: 1,
    src: 'SRD 5.1 Worg (CR 1/2, Large, speed 50); content/monsters.json worg; the bite\'s knockdown (STR 13, prone) is read (09-27)'
  },
  // Third Lamp (deep.js S.raid) and the fallback line (S.fallback): the spell-weaver has her own routine (ai.js weaver);
  // the plain drow fight by brute() (a blade in reach, else the hand crossbow). Their Darkness and light sensitivity are not read.
  spellweaver: {
    name: 'Drow Spell-Weaver', type: 'humanoid', sheet: 'spellweaver_p1', cr: '6', ac: 12, hp: 45, speed: 30, size: 1, reach: 5, darkvision: 120,
    abil: { str: 9, dex: 14, con: 11, int: 17, wis: 12, cha: 11 }, init: 2, perception: 14, stealth: 5,
    saves: { str: -1, dex: 2, con: 0, int: 3, wis: 1, cha: 0 },
    attacks: { firebolt: { name: 'Fire Bolt', atk: 6, dice: '2d10', mod: 0, type: 'fire', ranged: true, spell: true, range: [120, 120], fx: 'fire' } },
    multi: 1, fey: true,
    // the SRD Mage's list (RULED 09-28: the stat blocks' lists as the NPC lists; the 8-bit's Lightning Bolt for Fireball, and Hold Person):
    // a 9th-level caster, INT, DC 14, +6 -- cast through the real spells by the class tactics (js/tactics.js); the old weave retired
    caster: { lvl: 9, ab: 'int', dc: 14, atk: 6, slots: [4, 3, 3, 3, 1], known: ['firebolt', 'light', 'magicmissile', 'shield', 'mageArmor', 'mistystep', 'holdperson', 'lightningbolt', 'greaterinvisibility', 'icestorm', 'coneofcold'] },
    darkness: { r: 15, range: 60, chance: 0.35 }, lightSensitive: true, // (the 8-bit's `darkness` special, once; sunlight sensitivity: crossed 09-28)
    src: 'content/monsters.json spellweaver (game-original, CR 6): Fire Bolt; a line of lightning (recharge 5-6, DEX 14, 8d6); Hold once (WIS 14, paralyzed, a save each turn) -- SENSES (ours, 11-10): Stealth +5, because a drow, Stealth-proficient as the SRD Drow: DEX +2, proficiency +3 at CR 6; passive Perception 14, because a drow, Perception-proficient as the SRD Drow: 10 + WIS +1 + 3 (11 before)'
  },
  drowling: {
    name: 'Drow', type: 'humanoid', sheet: 'drow_p1', humanoid: true, cr: '1/4', ac: 15, metalArmor: 'chain shirt', hp: 13, speed: 30, size: 1, reach: 5, darkvision: 120,
    abil: { str: 10, dex: 14, con: 10, int: 11, wis: 11, cha: 12 }, init: 2, perception: 12, stealth: 4,
    saves: { str: 0, dex: 2, con: 0, int: 0, wis: 0, cha: 1 },
    attacks: {
      shortsword: { name: 'Shortsword', atk: 4, dice: '1d6', mod: 2, type: 'piercing', reach: 5 },
      crossbow: { name: 'Hand Crossbow', atk: 4, dice: '1d6', mod: 2, type: 'piercing', range: [30, 120], ranged: true, poison: { dc: 13 } }
    },
    multi: 1, fey: true, darkness: { r: 15, range: 60, chance: 0.2 }, lightSensitive: true, // (innate Darkness once on the 8-bit's chance; sunlight sensitivity: crossed 09-28)
    src: 'SRD 5.1 Drow (CR 1/4); content/monsters.json drow (the pipeline-1 drow sheet; the captains keep the LPC one)'
  },
  // the sect blades (deep.js, the first rest after Torvald): Sneak Attack, and Assassinate on a party caught unaware
  // (11-20, cutter-1120b: their own drawn fight figure, sectblade_p2, the art desk's ART-148-COMBAT, tools/silversands-fight-sheet.py -- a shortsword in each hand;
  // assassin_p1 retires from them. Its attack2, the left-hand thrust, is in hand: every blow plays `attack`)
  assassin: {
    name: 'Sect Blade', type: 'humanoid', sheet: 'sectblade_p2', cr: '8', ac: 15, armor: 'studded leather', hp: 78, speed: 30, size: 1, reach: 5,
    abil: { str: 11, dex: 16, con: 14, int: 13, wis: 11, cha: 10 }, init: 3, perception: 13, stealth: 9,
    saves: { str: 0, dex: 6, con: 2, int: 4, wis: 0, cha: 0 },
    attacks: {
      shortsword: { name: 'Shortsword', atk: 6, dice: '1d6', mod: 3, type: 'piercing', reach: 5, save: { ab: 'con', dc: 15, dice: '7d6', type: 'poison', half: true } },
      crossbow: { name: 'Light Crossbow', atk: 6, dice: '1d8', mod: 3, type: 'piercing', range: [80, 320], ranged: true, save: { ab: 'con', dc: 15, dice: '7d6', type: 'poison', half: true } }
    },
    multi: ['shortsword', 'shortsword'], sneak: '4d6', assassinate: true, worksDark: true, /* (worksDark: an ambusher walks in with no light and strikes none -- js/aidark.js, 11-13) */ resist: ['poison'], evasion: true,
    src: 'content/monsters.json assassin (the SRD 5.1 Assassin as the sect\'s blade, CR 8): two shortsword cuts with CON 15 poison, Sneak Attack 4d6, Assassinate (a critical on a creature caught unaware); the Light Crossbow +6 1d8+3 80/320 with the same CON 15 7d6 poison (SRD 5.1, loosed when nothing is in reach: ai.js volley; 10-02 runner); Evasion is DATA ONLY (evasion: true, SRD 5.1)', todo: 'Evasion is not read: RU.evasion (js/rules.js) answers only a rogue or monk of level 7, and battle.js makeFoe does not carry d.evasion'
  },
  // the stone giant's camp (deep.js S.giant): the giant and three duergar
  stonegiant: {
    name: 'Stone Giant', type: 'giant', sheet: 'stonegiant_p1', cr: '7', ac: 17, hp: 126, speed: 40, climbs: 15, size: 3, reach: 15, darkvision: 60, // (climbs 15 since 10-05 night, Griz: "see above note to scale giant climb to 15"; 20 from 10-05 evening, Griz: "Here's the lever that'll probably make the difference - Giant climb speed to 20"; before that 10. Ours, not the SRD's -- stone into stone, clinging; Griz, 10-04 night)
    abil: { str: 23, dex: 15, con: 20, int: 10, wis: 12, cha: 9 }, init: 2, perception: 14, athletics: 12, // (SRD 5.1 Skills: Athletics +12 -- the Shove from the face reads it: ai.js shoveOff, 10-05 night)
    saves: { str: 6, dex: 5, con: 8, int: 0, wis: 4, cha: -1 },
    attacks: {
      greatclub: { name: 'Greatclub', atk: 9, dice: '3d8', mod: 6, type: 'bludgeoning', reach: 15 },
      rock: { name: 'Rock', atk: 9, dice: '4d10', mod: 6, type: 'bludgeoning', range: [60, 240], ranged: true, fx: 'rock', prone: 17, hurled: true, fxSize: 21, fxRamp: 'silver' } // (fx 'rock': a lump in a lob, js/fx.js -- a bolt's speck till 10-08; hurled: a rock a stone giant can catch)
    },
    multi: ['greatclub', 'greatclub'],
    // Rock Catching (SRD 5.1: "If a rock or similar object is hurled at the giant, the giant can, with a successful DC 10 Dexterity saving throw, catch the missile and take no bludgeoning damage
    // from it"): the DC, read by js/battle.js attack on a hurled rock that hits her -- her CATCH row (10-08, Griz: "make the unnecessary rock catch animation"; the grid's rules §2.7)
    rockCatch: 10,
    src: 'SRD 5.1 Stone Giant (CR 7, Huge, greatclub reach 15 ft; Rock as a ranged attack, thrown when no one is in reach); content/monsters.json stonegiant; the rock knocks prone (STR 17)'
  },
  duergar: {
    name: 'Duergar', type: 'humanoid', sheet: 'duergar_p0', cr: '1', ac: 16, metalArmor: 'scale mail', shield: true, hp: 26, speed: 25, size: 1, reach: 5, darkvision: 120, invisibility: true,
    abil: { str: 14, dex: 11, con: 14, int: 11, wis: 10, cha: 9 }, init: 0, perception: 10,
    saves: { str: 2, dex: 0, con: 2, int: 0, wis: 0, cha: -1 },
    attacks: { warpick: { name: 'War Pick', atk: 4, dice: '1d8', mod: 2, type: 'piercing', reach: 5 }, javelin: { name: 'Javelin', atk: 4, dice: '1d6', mod: 2, type: 'piercing', range: [30, 120], ranged: true, count: 2, enlarged: '2d6' } }, // (the javelin, SRD 5.1: 2d6 enlarged; ai.js brute grows it first -- 10-02)
    multi: 1, resist: ['poison'], enlarge: { dice: '2d8' }, lightSensitive: true, resilient: true, // (Duergar Resilience, SRD 5.1: advantage on saves against poison, spells, illusions, charm and paralysis -- js/rules.js RU.save; 10-02 runner)
    src: 'SRD 5.1 Duergar (CR 1): war pick; Enlarge once (an action: its pick hits for 2d8+2); Invisibility (an action, till it attacks, casts or grows: ai.js brute, torchdark 09-28); content/monsters.json duergar'
  },
  // the rescue in the dens (events.js, quest `cull`): the roost overhead, and its one law -- no fire, no thunder
  giantbat: {
    name: 'Giant Bat', type: 'beast', sheet: 'giantbat_p1', cr: '1/4', ac: 13, hp: 22, speed: 60, walk: 10, fly: 60, size: 2, reach: 5, blindsight: 60, // (walk: SRD 5.1 "Speed 10 ft., fly 60 ft." -- what a Wild Shape's bat walks when it cannot fly, 10-08)
    abil: { str: 15, dex: 16, con: 11, int: 2, wis: 12, cha: 6 }, init: 3, perception: 11,
    saves: { str: 2, dex: 3, con: 0, int: -4, wis: 1, cha: -2 },
    attacks: { bite: { name: 'Bite', atk: 4, dice: '1d6', mod: 2, type: 'piercing', reach: 5 } },
    multi: 1,
    src: 'SRD 5.1 Giant Bat (CR 1/4, Large, fly 60: here it moves 60 on the ground); content/monsters.json giantbat', todo: 'flight is not read (it goes round, not over)'
  },
  // the drain cut (deep.js S.drainCut): two black puddings. Slashing or lightning splits one (at 10 HP or more)
  pudding: {
    name: 'Black Pudding', type: 'ooze', sheet: 'pudding_p2', small: 'puddingm_p2', cr: '4', ac: 7, hp: 85, speed: 20, climbs: 20, size: 2, reach: 5, blindsight: 60, blind: true,
    abil: { str: 16, dex: 5, con: 16, int: 1, wis: 6, cha: 1 }, init: -3, perception: 8,
    saves: { str: 3, dex: -3, con: 3, int: -5, wis: -2, cha: -5 },
    attacks: { pseudopod: { name: 'Pseudopod', atk: 5, dice: '1d6', mod: 3, type: 'bludgeoning', extra: '4d8', extraType: 'acid', reach: 5 } },
    multi: 1, immune: ['acid', 'cold', 'lightning', 'slashing'], split: true, corrosive: 'form', spiderClimb: true, /* (SRD 5.1 Black Pudding, Spider Climb -- flagged 12-08, art 118) */ condImmune: ['blinded', 'charmed', 'deafened', 'exhaustion', 'frightened', 'prone', 'asleep'], // (SRD 5.1 blinded, charmed, deafened, exhaustion, frightened, prone, which this entry now carries itself -- the 8-bit sheet had blinded, frightened, prone, asleep; asleep kept, 10-02 runner)
    src: 'SRD 5.1 Black Pudding (CR 4, Large): pseudopod + 4d8 acid; immune acid, cold, lightning, slashing; Split (read: battle.js split); Corrosive Form: 1d8 acid to a melee striker, -1 to a nonmagical weapon that hits it, -1 AC to armour its pseudopod hits (js/traits.js, 09-28)', todo: 'the SRD\'s wear is permanent: the grid keeps it to the fight till the 8-bit\'s gear can wear (his word)'
  },
  // ------------------------------------------------------------------ people (09-27): KayKit Adventurers greyed or turned (tools/deep16-figures.json)
  // the line across the bridge (events.js, enter:warrens_a): the Captain's stable, five guards and their sergeant
  guard: {
    name: 'Line Guard', type: 'humanoid', sheet: 'guard_p2', cr: '1/8', ac: 16, metalArmor: 'chain shirt', shield: true, hp: 11, speed: 30, size: 1, reach: 5,
    abil: { str: 13, dex: 12, con: 12, int: 10, wis: 11, cha: 10 }, init: 1, perception: 12,
    saves: { str: 1, dex: 1, con: 1, int: 0, wis: 0, cha: 0 },
    attacks: { spear: { name: 'Spear', atk: 3, dice: '1d6', mod: 1, type: 'piercing', reach: 5 },
      // (11-14, Griz: "do newland spear troopers get spears to throw?", then "yes to all four, build them - line guards aren't in any other fight": the SRD Guard's spear is
      // "Melee or Ranged Weapon Attack ... range 20/60 ft."; ours carries two to throw and keeps the one in its hand -- the count the seat's, his to change)
      throwspear: { name: 'Thrown Spear', atk: 3, dice: '1d6', mod: 1, type: 'piercing', range: [20, 60], ranged: true, count: 2, row: 'throw' } }, // (row: guard_p2's own throw, the art desk's ART-WANTED-86, 11-19 -- tools/guard-spear-sheet.py)
    multi: 1, src: 'SRD 5.1 Guard (CR 1/8): spear, melee or thrown 20/60; content/monsters.json guard (the Line Guard); his own figure since 11-18, guard_p2 (the art desk\'s 77 fight figures, the man: padded jack, iron cap, the spear -- tools/folk-costume-sheet.py; the KayKit guard_p1 before, still the Hired Sword\'s and the Hired Blade\'s)'
  },
  // THE LINE GUARD PIKEMAN (RULED 2026-11-25, Griz: "build both and outbox the Keep Back and any other rows we need for those two"; the art desk's clean-shaven pikeman,
  // art-wanted 94, ART-158, guardpike_p2 -- the cutter's 9648eaa8): the Line Guard's block (SRD 5.1 Guard) with the SRD pike for his spear and shield -- two-handed, heavy,
  // reach 10 ft, its opportunity attacks too (srd/04-equipment.md) -- so AC 14 (the chain shirt, no shield) and no spears to throw (both hands on the pike). CR 1/8 as the
  // Guard (the seat's call: a heavier blow for 2 less AC). NOT trained by his block: Soldiering is the fight's, where it fields Dunmore's men in formation (a fight's
  // `soldiering`, js/battle.js Battle.drilled) -- the Line's second rank, behind the four shields
  guardpike: {
    name: 'Line Guard Pikeman', type: 'humanoid', sheet: 'guardpike_p2', cr: '1/8', ac: 14, metalArmor: 'chain shirt', hp: 11, speed: 30, size: 1, reach: 10,
    abil: { str: 13, dex: 12, con: 12, int: 10, wis: 11, cha: 10 }, init: 1, perception: 12,
    saves: { str: 1, dex: 1, con: 1, int: 0, wis: 0, cha: 0 },
    attacks: { pike: { name: 'Pike', atk: 3, dice: '1d10', mod: 1, type: 'piercing', reach: 10, kind: 'pike', props: ['heavy', 'reach', 'two-handed'] } },
    multi: 1, src: 'SRD 5.1 Guard (CR 1/8) with a pike (11-25): the Line Guard in Captain Dunmore\'s stable, the second rank behind the shields -- chain shirt AC 14, no shield, the pike +3 1d10+1 reach 10 ft (srd/04-equipment.md: two-handed, heavy, reach); his figure guardpike_p2 (art-wanted 94); trained where a fight fields him in formation'
  },
  // the ladder's wagon yard: two who rode guard on the wagon (SRD 5.1 Guard; the ladder's own, not the 8-bit game's)
  hiredsword: {
    name: 'Hired Sword', type: 'humanoid', sheet: 'guard_p1', humanoid: true, cr: '1/8', ac: 16, metalArmor: 'chain shirt', shield: true, hp: 11, speed: 30, size: 1, reach: 5,
    abil: { str: 13, dex: 12, con: 12, int: 10, wis: 11, cha: 10 }, init: 1, perception: 12,
    saves: { str: 1, dex: 1, con: 1, int: 0, wis: 0, cha: 0 },
    attacks: { spear: { name: 'Spear', atk: 3, dice: '1d6', mod: 1, type: 'piercing', reach: 5 } },
    multi: 1, src: 'SRD 5.1 Guard (CR 1/8): the ladder\'s wagon yard, riding guard (Griz, 09-27: "a pair of soldiers")'
  },
  // the ladder's wagon yard since 09-27 (Griz: "consult the katarina wagon troops and use two of those soldiers (if we rolled
  // them, what weapons) and make the armor on these guys as if it was black armor"; ladder only, stock and climb): the Dominion
  // patrol's LINE SOLDIERS (dominion-patrol-the-fare-home.pdf: fighter 2, "two with glaives, two with sword and shield"); two
  // rolled d4 3 and 4, the sword-and-shield pair: half plate, shield, Defense style. His drawn figure since 11-24 (art-wanted 95, the art desk's ART-159:
  // tools/dominion-sheet.py): dominion_p2 -- the longsword's `attack`, the shield's `push`, and his Light Crossbow's own `lightcrossbow` row
  // SOLDIERING since 11-24 (Griz, 11-21: "Dominion still needs it"; 11-24, a wagon met on the grid "with Soldiering's wall and pike rank" -- the seat dominion-1124):
  // the line soldiers set the shield wall, the draggers' pikes strike through it (js/features.js F.soldiering, the block's trait, as the dwarven troops')
  dominion: {
    name: 'Dominion Soldier', type: 'humanoid', sheet: 'dominion_p2', humanoid: true, soldiering: true, cr: '1/2', ac: 19, metalArmor: 'half plate', shield: true, hp: 20, speed: 30, size: 1, reach: 5,
    abil: { str: 15, dex: 12, con: 14, int: 10, wis: 10, cha: 10 }, init: 1, perception: 10,
    saves: { str: 4, dex: 1, con: 4, int: 0, wis: 0, cha: 0 },
    attacks: {
      longsword: { name: 'Longsword', atk: 4, dice: '1d8', mod: 2, type: 'slashing', reach: 5 },
      crossbow: { name: 'Light Crossbow', atk: 3, dice: '1d8', mod: 1, type: 'piercing', range: [80, 320], ranged: true }
    },
    multi: 1, secondWind: '1d10+2', actionSurge: true, // (ai.js brute: once each; review 09-28 #16)
    src: 'dominion-patrol-the-fare-home.pdf LINE SOLDIERS (fighter 2, sword and shield: AC 19, HP 20, longsword +4 1d8+2, light crossbow +3 1d8+1 80/320) -- SENSES (ours, 11-10): Stealth none, its DEX check (+1), because a line soldier in heavy armour (AC 19); passive Perception 10, because 10 + WIS +0, no Perception skill'
  },
  // THE DOMINION'S PATROL WHOLE (RULED 11-24, Griz: "we'll waive the glaive and call that the draggers pike, request dominion sergeant and cleric art, and dominion wagon
  // for the snoot with patrol lady, cleric, 2 sergeant, 4 foot and 4 dragger"; the seat dominion-1124). His patrol page, The Fare Home (dominion-patrol-the-fare-home.pdf,
  // read whole 11-24 with pypdf): "one warlock lady in command, a cleric under her, two sergeants who despise each other, and eight men" -- the lady `patrollady` below,
  // the line soldiers `dominion` above, and these four. The page's PHB pieces are read by the SRD (RULED 10-17, SRD-clean): each name says what was swapped
  // THE DRAGGER (THE DRAGGERS, fighter 1): "gladiator harness, pike and cestus"; the page's "two with glaives" among the line soldiers are these, with pikes (his
  // ruling). AC 15 = studded leather 12 + DEX 2 + Defense 1. The SRD fighter 1's Second Wind (1d10+1), which the page leaves off. WAGON DRILL BUILT 11-25 (`wagonDrill`,
  // js/features.js F.aiWagonDrill -- RULED, Griz: "3 - it more just how the patrol handles its encounters, recruitable or hostile. Dragging into unfavorable flanking could make
  // it exciting without a rescue", "6 - yes"): the downed first, the pike dropped, dragged into the patrol's flank. Before 11-25 it was NOT built: the dragger fought as a piker (RULED 11-24, Griz: "that's good for an encounter lane (though the footmen and sergeants to
  // focus dragged heroes), but these snoot wagons are on special assignment and aren't in 'dominion recruiting mode'" -- filed by the desk for a recruiting-mode encounter). CR 1/4 beside the SRD's Guard (1/8: AC 16, 11 HP, +3 1d6+1) and the pike trooper
  // (1/4: AC 16, 11 HP, +3 1d10+1) -- the seat's, the DMG's table not being the SRD's. His sheet dragger_p2 (ART-159, 66966123)
  // THE NET AND THE HOOKED PIKE (2026-11-25, the seat nets-1125; Griz: "lane the draggers get nets a hooked piked, and with a prone-inducing move, drag prone not 0 hp"): one net
  // each (`net`, the SRD 5.1's: thrown 5/15, +4 -- DEX 2 and the fighter's proficiency with a martial ranged weapon -- a hit restrains, DC 10 STR to get free, 5 slashing to the net,
  // AC 10), and the pike a hooked one (the same SRD pike's numbers; its hook the Shove to knock prone at its 10 ft -- js/features.js F.hook). The drill takes the prone and the
  // netted as it takes the downed (F.aiWagonDrill)
  // THE HOOK'S HOLD (2026-11-26, the seat fable-party-1125; RULED, Griz: "Turn off dragging 0 hp folk but otherwise these lean", "my hunch is saying only the netted"): the
  // pike is kept and its hook takes the NET on one awake in it -- no hand on a body, none at 0, no second dragger; the net thrown at one prone ahead of the pike rank
  // (js/features.js THE HOOK'S HOLD). What the lines above say of the downed, the dropped pike and the cestus hold stood from 11-25 to then
  dragger: {
    name: 'Dragger', type: 'humanoid', sheet: 'dragger_p2', humanoid: true, soldiering: true, wagonDrill: true, cr: '1/4', ac: 15, armor: 'studded leather', hp: 12, speed: 30, size: 1, reach: 10, // (reach 10: the pike's, its opportunity attacks too -- SRD 5.1 Reach)
    abil: { str: 15, dex: 14, con: 14, int: 9, wis: 11, cha: 10 }, init: 2, perception: 10, athletics: 4,
    saves: { str: 4, dex: 2, con: 4, int: -1, wis: 0, cha: 0 }, // (the fighter's STR and CON, +2)
    attacks: {
      pike: { name: 'Hooked Pike', atk: 4, dice: '1d10', mod: 2, type: 'piercing', reach: 10, kind: 'pike', props: ['heavy', 'reach', 'two-handed'] }, // (the hook: F.hook, the Shove to knock prone at this reach -- nets-1125)
      cestus: { name: 'Cestus', atk: 4, dice: '1d4', mod: 2, type: 'bludgeoning', reach: 5 } // ("the spiked wrap leaves the hand free: a dragger can grapple and still strike")
    },
    net: { atk: 4, range: [5, 15] }, // (the SRD 5.1 net, one, thrown once a fight -- js/features.js F.throwNet; nets-1125)
    multi: 1, secondWind: '1d10+1',
    src: 'dominion-patrol-the-fare-home.pdf THE DRAGGERS (fighter 1: AC 15 studded harness and Defense, HP 12 1d10+2, Athletics +4, Acrobatics +4, pike +4 1d10+2 reach 10 ft, cestus +4 1d4+2); Second Wind 1d10+1 the SRD fighter 1\'s; Wagon Drill built 11-25 (js/features.js F.aiWagonDrill); the net (SRD 5.1, thrown 5/15) and the pike\'s hook (ours: the SRD Shove to knock prone at its reach) 11-25 on his "lane the draggers get nets a hooked piked, and with a prone-inducing move, drag prone not 0 hp"; since 11-26 the pike kept and its hook hauling only the net on one awake in it, none at 0 (js/features.js THE HOOK\'S HOLD), his "only the netted"; his sheet dragger_p2 -- SENSES (ours, 11-10): Stealth none, its DEX check (+2), a youth in a studded harness in a drilled rank; passive Perception 10, because 10 + WIS +0'
  },
  // THE SERGEANTS (the page's two, "who despise each other"; Kat's book, serial-castegut 01:29, "two sergeants, who between them are conducting a war"): built by
  // the class (js/classes.js NPC.NAMED) so the SRD's Champion is whole -- Improved Critical, Second Wind, Action Surge and the style. Their plate and its AC are the
  // page's (`buildAC`: the game's items have no full plate). Trained in Soldiering: the Ledger's shield joins the wall. ONE sergeant figure with both kits as its rows
  // (art-wanted 99; RULED 11-24, Griz: "I don't want to art request a sergeant variant - we could add combat rows to the sergeant we're already requesting"): the art
  // desk's ART-163, cut 11-25 (tools/dmsergeant-sheet.py) as dmsergeant_p2, the greatsword, and dmsergeantshield_p2, the longsword and shield with the wall's `push`
  // -- one man, one face, each kit a sheet (they stood on the line soldier's dominion_p1 till then). Each leads four men, two line soldiers and two draggers (RULED 11-24: "I like the sergeant for every 4 men (2
  // and 2 dragger)"): the wagon's squads, snoot-mode/js/data.js and data/fights.js snootwagon. Both Champions within the SRD (RULED 11-24: "3 - we can Champion within
  // SRD for both sergeants and file the need for his feat with the leveling lane" -- the Ledger's trip, menace and riposte wait there as a feat; they came 11-25 as three
  // Drillyard plays, and the Ledger a Drillyard 3: below)
  // SERGEANT OF THE RIGHT HAND, "the Blade": fighter 3, the Champion as the page has him, Great Weapon Fighting, the greatsword; the handaxe to throw
  sergeantblade: {
    name: 'Sergeant (the Blade)', type: 'humanoid', sheet: 'dmsergeant_p2', humanoid: true, soldiering: true, commander: true, cr: '2', ac: 18, metalArmor: 'plate', hp: 28, speed: 30, size: 1, reach: 5,
    abil: { str: 16, dex: 10, con: 14, int: 9, wis: 11, cha: 12 }, init: 0, perception: 10, athletics: 5,
    saves: { str: 5, dex: 0, con: 4, int: -1, wis: 0, cha: 1 },
    attacks: { greatsword: { name: 'Greatsword', atk: 5, dice: '2d6', mod: 3, type: 'slashing', reach: 5, gwf: true } },
    multi: 1, secondWind: '1d10+3', actionSurge: true, build: 'bladesergeant', buildAC: true, // (the attack above stands if the build cannot)
    src: 'dominion-patrol-the-fare-home.pdf SERGEANT OF THE RIGHT HAND, "the Blade" (fighter 3 Champion: AC 18 full plate, HP 28, Athletics +5, Intimidation +3, crits on 19-20, Second Wind 1d10+3, Action Surge, Great Weapon Fighting; greatsword +5 2d6+3, handaxe +5 1d6+3 20/60) -- SENSES (ours, 11-10): Stealth none, a sergeant in full plate; passive Perception 10'
  },
  // SERGEANT OF THE LEFT HAND, "the Ledger": the page's Battle Master is the PHB's -- read as the SRD's one fighter archetype, the Champion, its superiority dice (Trip,
  // Menacing, Riposte) left off; the Dueling style, the longsword and shield. His javelins (+5 1d6+3 30/120) are thrown as the kit's handaxes (+5 1d6+3 20/60): the game
  // has no javelin. A DRILLYARD 3 SINCE 11-25 (RULED, Griz: "Ledger:  Drilyard plays:  with 'spook' instead of 'cow"; the seat snoot-1125): the page's Trip, Menacing and
  // Riposte as the Drillyard's TAKE THE LEGS, SPOOK and STRIKE BACK, DC 13 by his STR, four openings for the page's 4d8 (js/classes.js NPC.NAMED ledgersergeant)
  sergeantledger: {
    name: 'Sergeant (the Ledger)', type: 'humanoid', sheet: 'dmsergeantshield_p2', humanoid: true, soldiering: true, commander: true, cr: '2', ac: 20, metalArmor: 'plate', shield: true, hp: 28, speed: 30, size: 1, reach: 5,
    abil: { str: 16, dex: 10, con: 14, int: 12, wis: 12, cha: 10 }, init: 0, perception: 12, athletics: 5,
    saves: { str: 5, dex: 0, con: 4, int: 1, wis: 1, cha: 0 },
    attacks: { longsword: { name: 'Longsword', atk: 5, dice: '1d8', mod: 5, type: 'slashing', reach: 5 } },
    multi: 1, secondWind: '1d10+3', actionSurge: true, build: 'ledgersergeant', buildAC: true,
    src: 'dominion-patrol-the-fare-home.pdf SERGEANT OF THE LEFT HAND, "the Ledger" (fighter 3 Battle Master -- read as ours, the Drillyard, since 11-25: Trip, Menacing and Riposte as TAKE THE LEGS, SPOOK and STRIKE BACK, DC 13, four openings for the 4d8; till then the SRD\'s Champion: AC 20 full plate and shield, HP 28, Athletics +5, Perception +2, Second Wind 1d10+3, Action Surge, Dueling; longsword +5 1d8+5; javelin +5 1d6+3 30/120 thrown as a handaxe) -- SENSES (ours, 11-10): Stealth none, full plate; passive Perception 12, 10 + WIS +1 + proficiency'
  },
  // THE MENDER (the page's GLASS-CLERIC, cleric 3, "her holy symbol is a small mirror on a cord"; Kat's book 03:21, "a mender of my office is addressed Mender";
  // dominion.md, "MENDERS OUTRANK SERGEANTS", clerics of Tronu): the page's Trickery Domain is the PHB's -- read as our own, the Window, Tronupholen's menders'
  // (Katarina's; js/classes.js NPC.SUBS -- its Doubling is the page's Invoke Duplicity, the Hand on the Neck its blessing), built by the class with the page's list.
  // AC 16 (RULED 11-24, Griz: "4 - with you on 4", on the desk's lean): the page's 16 kept as HALF PLATE, 15 + DEX 1, the Dominion's issue as the line soldiers wear it
  // -- her look stays the page's tailored black breastplate (the game has no half plate item: `buildAC`). Her own figure since 11-25 (art-wanted 100): the art desk's
  // ART-164, cut as mender_p2 (tools/mender-sheet.py) -- the mace, the mirror held out (`cast`) and lifted (`castup`); she stood on the stock cleric's npccleric_p0 till then
  mender: {
    name: 'Mender', type: 'humanoid', sheet: 'mender_p2', humanoid: true, cr: '1', ac: 16, metalArmor: 'half plate', hp: 24, speed: 30, size: 1, reach: 5,
    abil: { str: 10, dex: 12, con: 14, int: 10, wis: 15, cha: 13 }, init: 1, perception: 12,
    saves: { str: 0, dex: 1, con: 2, int: 0, wis: 4, cha: 3 },
    attacks: { mace: { name: 'Mace', atk: 2, dice: '1d6', mod: 0, type: 'bludgeoning', reach: 5 } }, // ("She would rather not")
    multi: 1, build: 'wagonmender', buildAC: true,
    src: 'dominion-patrol-the-fare-home.pdf THE GLASS-CLERIC (cleric 3, Trickery -- read as our Window: AC 16 as half plate, his ruling of 11-24, HP 24 3d8+6, WIS 15, spell DC 12 +4, slots 4/2; sacred flame, guidance, thaumaturgy; bless, healing word, sanctuary, shield of faith; hold person, spiritual weapon; mace +2 1d6) -- SENSES (ours, 11-10): Stealth none, its DEX check (+1); passive Perception 12, 10 + WIS +2'
  },
  veteran: {
    name: 'Sergeant', type: 'humanoid', sheet: 'veteran_p1', cr: '3', ac: 17, metalArmor: 'splint', hp: 58, speed: 30, size: 1, reach: 5,
    abil: { str: 16, dex: 13, con: 14, int: 10, wis: 11, cha: 10 }, init: 1, perception: 12,
    saves: { str: 3, dex: 1, con: 2, int: 0, wis: 0, cha: 0 },
    attacks: {
      longsword: { name: 'Longsword', atk: 5, dice: '1d8', mod: 3, type: 'slashing', reach: 5 },
      shortsword: { name: 'Shortsword', atk: 5, dice: '1d6', mod: 3, type: 'piercing', reach: 5 },
      crossbow: { name: 'Heavy Crossbow', atk: 3, dice: '1d10', mod: 1, type: 'piercing', range: [100, 400], ranged: true, row: 'crossbow' } // (row: veteran_p1's own `crossbow`, the art desk's 12-01 page -- his "Compare with weapon loadout")
    },
    multi: ['longsword', 'longsword', 'shortsword'], src: 'SRD 5.1 Veteran (CR 3); content/monsters.json veteran (the line\'s Sergeant); the Heavy Crossbow +3 1d10+1 100/400 (SRD 5.1, loosed when nothing is in reach: ai.js volley; 10-02 runner)'
  },
  // the Snoot's glory-seekers on the road south (events.js S.snoot)
  gloryseeker: {
    name: 'Glory-Seeker', type: 'humanoid', sheet: 'gloryseeker_p2', cr: '1', ac: 15, armor: 'hide armor', shield: true, hp: 38, speed: 30, size: 1, reach: 5, darkvision: 60,
    abil: { str: 16, dex: 12, con: 13, int: 7, wis: 10, cha: 9 }, init: 1, perception: 10,
    saves: { str: 3, dex: 1, con: 1, int: -2, wis: 0, cha: -1 },
    attacks: { spear: { name: 'Spear', atk: 5, dice: '1d8', mod: 3, type: 'piercing', reach: 5 }, bite: { name: 'Bite', atk: 5, dice: '1d4', mod: 3, type: 'piercing', reach: 5 } },
    multi: ['spear', 'bite'], src: 'content/monsters.json gloryseeker (the 8-bit game\'s own: the Snoot\'s young blood, from the SRD gnoll) -- SENSES (ours, 11-10): Stealth none, its DEX check (+1), because the young blood of the SRD Gnoll, which has no Stealth; passive Perception 10, because 10 + WIS +0, the Gnoll passive'
  },
  gnoll: {
    name: 'Gnoll', type: 'humanoid', sheet: 'gnoll_p2', cr: '1/2', ac: 15, armor: 'hide armor', shield: true, hp: 22, speed: 30, size: 1, reach: 5, darkvision: 60,
    abil: { str: 14, dex: 12, con: 11, int: 6, wis: 10, cha: 7 }, init: 1, perception: 10,
    saves: { str: 2, dex: 1, con: 0, int: -2, wis: 0, cha: -2 },
    attacks: {
      spear: { name: 'Spear', atk: 4, dice: '1d6', mod: 2, type: 'piercing', reach: 5 },
      bite: { name: 'Bite', atk: 4, dice: '1d4', mod: 2, type: 'piercing', reach: 5 },
      throwspear: { name: 'Thrown Spear', atk: 4, dice: '1d6', mod: 2, type: 'piercing', range: [20, 60], ranged: true, count: 1, twin: 'spear' }, // (its one spear: thrown, it bites -- battle.js spendThrow)
      longbow: { name: 'Longbow', atk: 3, dice: '1d8', mod: 1, type: 'piercing', range: [150, 600], ranged: true }
    },
    multi: 1, rampage: true, src: 'SRD 5.1 Gnoll (CR 1/2): spear or bite; content/monsters.json gnoll; Rampage: dropping one on its turn, a bonus-action bite after half its speed (js/traits.js, 09-28); the longbow +3 1d8+1 150/600 (SRD 5.1, loosed when nothing is in reach: ai.js volley; 10-02 runner); the spear thrown +4 1d6+2 20/60 (SRD 5.1 "Spear. Melee or Ranged Weapon Attack ... range 5 ft. or range 20/60 ft."; volley picks the likelier of it and the bow, so the spear inside 20 ft; 10-02)'
  },
  // GreyFang (10-08): the Lupine of the Gemorax fragment, ranger 11 of the Grey Road -- built by his class from js/classes.js NPC.NAMED greyfang (his bow, the
  // Grey Road, his Lupine senses), so a fight can stand him on either side; his story fight lends him to the party (data/fights.js greyfang, an ally). The
  // numbers below are what the build gives, for whatever reads a bestiary block (the Pocket DM's list); the build is what fights
  greyfang: {
    named: true, name: 'GreyFang', type: 'humanoid', sheet: 'greyfang_p1', cr: '8', ac: 15, speed: 30, size: 1, reach: 5,
    abil: { str: 12, dex: 18, con: 14, int: 10, wis: 16, cha: 10 }, init: 4, perception: 17, stealth: 8, darkvision: 60,
    saves: { str: 5, dex: 8, con: 2, int: 0, wis: 3, cha: 0 },
    attacks: { bow: { name: "GreyFang's Bow +1", atk: 11, dice: '1d8', mod: 5, type: 'piercing', ranged: true, range: [150, 600] }, sword: { name: 'Shortsword', atk: 8, dice: '1d6', mod: 4, type: 'piercing', reach: 5 } },
    multi: ['bow', 'bow'], build: 'greyfang',
    src: 'ours, 10-08: TarlynsPit/wiki/greyfang.md; js/classes.js NPC.NAMED greyfang (ranger 11, the Grey Road); invented.json #greyfang -- SENSES (ours, 11-10): Stealth +8, because a ranger of the Grey Road, Stealth-proficient at his 11th level (+4): DEX +4; passive Perception 17, because Perception-proficient at his level: 10 + WIS +3 + 4'
  },
  // (12-22, RULED, Griz: "They stand": a wizard of 7th with 70 HP, slots 5/4/4/2, placed by js/generalcut.js; the lines below are his block as first ruled)
  // General Grimlock Grim (11-10, RULED, Griz to the longbow cutter -- the story build's item M, his block): a wizard 5 of abjuration only, built by his class from
  // js/classes.js NPC.NAMED generalgrim (the specialist's slots 5/4/3, his abjurations, the grimlock's senses on a half-elf, claw, claw, bite, two actions a turn).
  // The numbers below are what the build gives, for whatever reads a bestiary block; the build is what fights. CR 4 is the seat's call (a wizard's 35 HP and AC 14
  // under Mage Armor, against two claw, claw, bites a round at +6). No story fight places him yet: deep16/?show=generalgrim
  generalgrim: {
    named: true, name: 'General Grimlock Grim', type: 'humanoid', sheet: 'generalgrim_p1', cr: '4', ac: 14, hp: 70, hitDice: '7d6', speed: 30, size: 1, reach: 5,
    abil: { str: 16, dex: 13, con: 13, int: 11, wis: 8, cha: 8 }, init: 1, perception: 9, darkvision: 60, blindsight: 30,
    saves: { str: 3, dex: 1, con: 1, int: 3, wis: 2, cha: -1 },
    attacks: { claw: { name: 'Claw', atk: 6, dice: '1d6', mod: 3, type: 'slashing', reach: 5 }, bite: { name: 'Bite', atk: 6, dice: '1d8', mod: 3, type: 'piercing', reach: 5 } },
    multi: ['claw', 'claw', 'bite'], build: 'generalgrim',
    src: 'ours, 11-10 (Griz: "Let\'s make him a 5th level abjurationist ... with a claw/claw/bite and whatever enhanced senses the grimlock get - start half-elf then give a grimlock twist"): js/classes.js NPC.NAMED generalgrim; the SRD 5.1 grimlock\'s scores and senses on a half-elf wizard; the Abjurationist ours; invented.json #general-grim-block -- SENSES (ours, 11-10): Stealth none, because a wizard not proficient in it (DEX +1, the grimlock\'s Stone Camouflage on his record with no mechanic); passive Perception 9, because not proficient: 10 + WIS -1 (Keen Hearing and Smell\'s advantage, as the SRD grimlock\'s block, adds nothing to the passive score)'
  },
  // Beholda, the General's ally (RULED 11-11: a foe beside him), out of his great screen at 7 (js/generalcut.js, 12-22): js/mpmon.js's own Beholda, built by NPC.NAMED generalbeholda;
  // the numbers here are what that build gives, for whatever reads a bestiary block. CR 3 is the seat's call
  generalbeholda: {
    named: true, name: 'Beholda', type: 'fey', sheet: 'beholda_p3', cr: '3', ac: 14, hp: 64, speed: 25, size: 1, reach: 5,
    abil: { str: 10, dex: 14, con: 14, int: 12, wis: 18, cha: 13 }, init: 2, perception: 17, darkvision: 120,
    saves: { str: 0, dex: 2, con: 2, int: 1, wis: 4, cha: 1 }, attacks: {}, build: 'generalbeholda',
    src: 'ours (Griz\'s Monster Party Mascot, js/mpmon.js, at 7th): the General\'s fight, 12-22 -- SENSES (ours, 11-10): Stealth none, its DEX check (+2), because an EyeGregore has no Stealth skill; passive Perception 17, because its race gives it Perception: 10 + WIS +4 + 3'
  },
  // the Harbinger (10-08, Griz: "He's yours my dude. Take the seat."): the made gnoll -- a gnoll Mr. Ripples thumbed on his walk to the Doors,
  // his mirror eyes in both sockets (TarlynsPit/wiki/the-trickster.md, the making). Ours, from SRD pieces; his kit by the seat on his leans
  // (..\handoff-2026-10-05-the-bestiary-after-the-bugs.md §9-§11): Backhand twice (the second on `backhand2`); POUNCE, the SRD lion's shape --
  // 20 ft of his turn and the first blow is the leap, its hit on the row's frame 6 (js/traits.js, battle.js); KNEEL, Hold Person with the
  // word said (the `cast` row is his kneel); DRINK LIGHT, his reaction -- a spell cast within 60 ft drunk as a Counterspell, healing him and
  // growing him a step (a check above 3rd; failed, he OVERFILLS and it goes through); FORETELL, a turn ending with no one in his reach, he
  // readies Mirror Strike for the first to step in. The mirror eyes are the Mirror's (no hiding before him in light, magic.js inMirror).
  harbinger: {
    name: 'Harbinger', type: 'monstrosity', sheet: 'mirrorgnoll_p1', cr: '13', ac: 18, hp: 155, speed: 40, size: 2, reach: 10, darkvision: 60,
    abil: { str: 24, dex: 14, con: 20, int: 10, wis: 14, cha: 17 }, init: 4, perception: 17, stealth: 7,
    saves: { str: 7, dex: 2, con: 10, int: 0, wis: 7, cha: 8 },
    attacks: { backhand: { name: 'Backhand', atk: 11, dice: '2d10', mod: 7, type: 'bludgeoning', reach: 10 } },
    multi: 3, mirrorEye: true, condImmune: ['charmed', 'frightened'],
    pounce: { dice: '3d10', dc: 17, min: 20 },
    drinkLight: { uses: 3, per: 10 }, // (uses a fight; per: hit points a level of the spell drunk)
    foretell: { name: 'Mirror Strike', atk: 11, dice: '3d10', mod: 7, type: 'piercing', reach: 10 },
    kneel: true, rise: { at: 0.5, reach: 15, grow: 1.3, call: { kind: 'mirrorhyena', n: 4 } }, // (call: the mirror hyenas he calls as he stands -- Griz, 10-08: "I would have used it as a hyena summons - maybe even mirror hyenas - with him rising and standing tall as they run past him to attack the party") // (rise: at half his hit points he stands to his full height -- ascend, then upright; reach 15, Drink Light full again)
    caster: { lvl: 9, ab: 'cha', dc: 15, atk: 7, slots: [0, 3], known: ['holdperson'] },
    // (his two levers on a party read -- a fight's callN: 'read', js/traits.js TR.reads -- 10-08, Griz: "the small party adjustment being a script to use the lesser used powers more often";
    // "from the mirror realm and has purple in the eyes ... some fraction (1/2, 1/4 - not variable by party threat) of HP and attack damage": under `under` he toys, over `over` his mirror double)
    // (his toying -- `toy: { under: 20 }`, js/traits.js toying -- CUT 2026-12-08, Griz: "lose the toying, they can reload", on his two watched fights pinned at the north wall)
    double: { over: 32, frac: 0.25 }, // (frac: a quarter, RULED -- Griz, 10-08: "1/4 looks great"; the four at 9th with 8 hyenas, 20 fights a cell: party wins 15 with none, 11 at 1/4, 8 at 1/2)
    ripple: { region: 'mane', every: 150, dur: 54, held: true, heldEvery: 90 }, // (the mirror ripple on his mane, frames at 60 Hz: deep16/js/ripple.js, the SRD seat's, 052e833 -- Griz, 10-08: "he's made by mr. ripples but is a lesser being -ripples will get it full body"; the Pounce ripples him whole, js/traits.js)
    src: 'ours (10-08): the made gnoll, CR 13 Large monstrosity from SRD pieces -- tuned on the bench to win about 6 in 10 alone against the four at 7th (Griz: "Try and get him 6/10 on a solo vs Aurdin Party 7 on the ladder"; seeds 1-5 at n=20, the swarm of four mirror hyenas at 34 HP and bite +5 2d4+2, his 155 HP, the ladder fight on the Gnoll Hills: 47 of 100 against the four at 7th (about 7 rounds, 17 Kneels), 18 at 8th, 6 at 9th, dev/bench16.py x fight=harbinger flvl=N -- Griz: "Do Mirror Hyena bite +5 for 2d4+2 and call it good") -- the lion\'s Pounce, Counterspell (Drink Light), Hold Person (Kneel), the Ready (Foretell); his five GPT sheets and the Pounce sheet, tools/mirrorgnoll-sheet.py -- SENSES (ours, 11-10): Stealth +7, because the made gnoll is a hunter that comes before anyone can move: DEX +2, proficiency +5 at CR 13; passive Perception 17, because a hunter, Perception-proficient: 10 + WIS +2 + 5'
  },
  // the mirror hyena (10-08, ours): the SRD Giant Hyena as Mr. Ripples makes things -- mirror eyes (the Mirror's eye, as the Harbinger's) and the
  // ripple over its whole body; the Harbinger calls three as he rises (js/traits.js rise). The hyena's sheet drawn half again as big (Large)
  // MR. RIPPLES, THE WALKING OLD ONE (11-13, the ripples-fight seat; Griz that day: "the random encounter (grid only) 'fight' with Mr. Ripples, where he does nothing if
  // wins initiative, on first player initiative a cutscreen ..."): a row so he can stand on the grid for that one meeting (js/ripplesfight.js), and nothing more. HIS KIT IS
  // NOT RULED: no blow, no power, no number of his own. The body's numbers are the SRD 5.1 Gnoll's, there so the engine has a row; initiative is his DEX's roll as any
  // creature's, and nothing else of the block is read before the fight is over. On his review sheet (ripples_blend_p1), the ripple over his whole body (Griz, 10-08:
  // "ripples will get it full body")
  ripples: {
    name: 'Mr. Ripples', named: true, sheet: 'ripples_blend_p1', cr: '?', ac: 15, hp: 22, speed: 30, size: 1, reach: 5,
    abil: { str: 14, dex: 12, con: 11, int: 6, wis: 10, cha: 7 }, init: 1, perception: 10,
    saves: { str: 2, dex: 1, con: 0, int: -2, wis: 0, cha: -2 },
    attacks: {}, multi: 0, mirrorEye: true, ripple: { region: 'body', every: 150, dur: 54 },
    src: 'ours (11-13): Mr. Ripples as he is met on his road -- the name, the review sheet, the ripple; HIS KIT IS NOT RULED and none is here; the body numbers are the SRD 5.1 Gnoll\'s as a stand-in, unread (the fight is a cut and a game over: js/ripplesfight.js) -- SENSES (ours, 11-10): Stealth none, its DEX check (+1), because the stand-in body is the SRD Gnoll\'s, which has no Stealth; passive Perception 10, because the gnoll\'s: 10 + WIS +0 (his own senses wait on his kit)'
  },
  mirrorhyena: {
    name: 'Mirror Hyena', type: 'beast', sheet: 'mirrorhyena_p1', cr: '1/2', ac: 12, hp: 34, speed: 50, size: 1, reach: 5, drawScale: 1.25,
    abil: { str: 16, dex: 14, con: 14, int: 2, wis: 12, cha: 7 }, init: 2, perception: 13,
    saves: { str: 3, dex: 2, con: 2, int: -4, wis: 1, cha: -2 },
    attacks: { bite: { name: 'Bite', atk: 5, dice: '2d4', mod: 2, type: 'piercing', reach: 5 } },
    madeStates: true, // (a made thing: normal, withered, charged -- js/seep.js THE MADE THINGS' STATES, 11-14. Its rider is THE PACK'S LAUGH since 11-14, Griz: "requires frightened, and that feeds two" -- js/seep.js THE MIRROR HYENA FEEDS ON FEAR: a pack not all charged shoves and does not bite; a lone one cannot feed; the Harbinger's four come charged; on its own three sheets since 11-14, the art desk's (art-wanted section 63; tools/mirrorhyena-sheet.py): mirrorhyena_p1, and mirrorhyena_emaciated_p1 when WITHERED, mirrorhyena_overcharged_p1 when CHARGED, by js/seep.js S.stateSheet; the engine's ripple and mirror eye kept over the drawn flecks and eyes, the cutter's call)
    multi: 1, rampage: true, packTactics: true, mirrorEye: true, ripple: { region: 'body', every: 130, dur: 54 }, // (Medium and Pack Tactics since the swarm, 10-08: Large, they could not get past him)
    laugh: { dc: 13 }, // (the pack's laugh at one of the party on the ground: WIS or a step up the fear scale; dc for the pair that starts it, +1 a hyena past two -- js/traits.js packLaugh, rules.js RU.FEAR; Griz, 10-08: "reaction to party member falling prone, play one laugh, beat, play the others")
    src: 'the SRD 5.1 Giant Hyena made over by Mr. Ripples, ours (10-08): the mirror eyes, the ripple, the hyena sheet at 1.25 (its own since 11-14: mirrorhyena_p1 and its two states, the art desk\'s paint-over of the hyena on its cell, still at 1.25); a swarm of four -- Medium, Pack Tactics, out at his flanks (Griz: "they just park behind him most of the fight instead of being a swarm of attackers"), lighter as his lever ("could making them mirrorhyena with different stats be the lever"): 34 HP (three quarters of the giant hyena), bite +5 2d4+2 (Griz: "Do Mirror Hyena bite +5 for 2d4+2 and call it good")'
  },
  hyena: {
    name: 'Hyena', type: 'beast', sheet: 'hyena_p2', cr: '0', ac: 11, hp: 5, speed: 50, size: 1, reach: 5,
    abil: { str: 11, dex: 13, con: 12, int: 2, wis: 12, cha: 5 }, init: 1, perception: 13,
    saves: { str: 0, dex: 1, con: 1, int: -4, wis: 1, cha: -3 },
    attacks: { bite: { name: 'Bite', atk: 2, dice: '1d6', mod: 0, type: 'piercing', reach: 5 } },
    multi: 1, packTactics: true, src: 'SRD 5.1 Hyena (CR 0, Pack Tactics); content/monsters.json hyena'
  },
  // the night crew in the Burial (deep.js, The One Law): Hask, his crew, and the wheelwright, who bolts when Hask falls
  // (his drawn fight sheet since 11-21, hask_p2: the art desk's ART-156-COMBAT, the pry-bar in his right hand and the knife in his left, cut by the cutter seat
  // cutter-hask2 -- both bar blows play `attack`, the knife its own `knife` row, his Parry the `parry` row; the KayKit render of 09-27, hask_p0 since 11-21,
  // leaves his fights; hask_p1 is his drawn town figure, ART-156)
  hask: {
    named: true, name: 'Hask', type: 'humanoid', sheet: 'hask_p2', cr: '2', ac: 15, hp: 65, speed: 30, size: 1, reach: 5,
    abil: { str: 15, dex: 16, con: 14, int: 14, wis: 11, cha: 14 }, init: 3, perception: 10,
    saves: { str: 4, dex: 5, con: 2, int: 2, wis: 2, cha: 2 }, // (SRD 5.1 Bandit Captain: Str +4, Dex +5, Wis +2 -- 10-06, the WIS +2 was dropped)
    attacks: { bar: { name: 'Pry-bar', atk: 5, dice: '1d6', mod: 3, type: 'bludgeoning', reach: 5 }, knife: { name: 'Knife', atk: 5, dice: '1d4', mod: 3, type: 'piercing', reach: 5 } },
    multi: ['bar', 'bar', 'knife'], parry: 2, src: 'content/monsters.json hask (the SRD 5.1 Bandit Captain as the night crew\'s boss)'
  },
  // HASK'S LIEUTENANT (10-28, Griz: "Take the leans" -- the difficulty lane §2.2/§3.2: the crew's fourth "a bandit captain in Hask's pattern, named for the crew (his lieutenant), the
  // scene's 'Four of them' kept"): Skell, the seat's name (invented.json #skell), Hask's own block -- the SRD 5.1 Bandit Captain with the crew's pry-bar and knife -- in the bandit's hood
  // (bandit_p1, a stand-in: the crew's tunic is Hask's and the crewmen's, the hood marks the one to watch)
  skell: {
    named: true, name: 'Skell', type: 'humanoid', sheet: 'bandit_p1', cr: '2', ac: 15, hp: 65, speed: 30, size: 1, reach: 5,
    abil: { str: 15, dex: 16, con: 14, int: 14, wis: 11, cha: 14 }, init: 3, perception: 10,
    saves: { str: 4, dex: 5, con: 2, int: 2, wis: 2, cha: 2 }, // (SRD 5.1 Bandit Captain: Str +4, Dex +5, Wis +2)
    attacks: { bar: { name: 'Pry-bar', atk: 5, dice: '1d6', mod: 3, type: 'bludgeoning', reach: 5 }, knife: { name: 'Knife', atk: 5, dice: '1d4', mod: 3, type: 'piercing', reach: 5 } },
    multi: ['bar', 'bar', 'knife'], parry: 2, src: 'the SRD 5.1 Bandit Captain (CR 2) in Hask\'s pattern (foes.js hask): Hask\'s lieutenant in the night crew, the crew\'s fourth (10-28)'
  },
  wheelwright: {
    name: 'Wheelwright', type: 'humanoid', sheet: 'wheelwright_p1', cr: '1', ac: 12, hp: 27, speed: 30, size: 1, reach: 5,
    abil: { str: 10, dex: 15, con: 10, int: 12, wis: 14, cha: 16 }, init: 2, perception: 16,
    saves: { str: 0, dex: 2, con: 0, int: 1, wis: 2, cha: 3 },
    attacks: {
      mallet: { name: 'Mallet', atk: 4, dice: '1d6', mod: 2, type: 'bludgeoning', reach: 5 },
      crossbow: { name: 'Hand Crossbow', atk: 4, dice: '1d6', mod: 2, type: 'piercing', range: [30, 120], ranged: true }
    },
    multi: ['mallet', 'mallet'], bolts: 'hask', sneak: '2d6', cunning: true, stealth: 4, // (the Spy's Sneak Attack 2d6, once a turn: battle.js; its Cunning Action waits to be built whole -- Griz, 10-02: "until it's built translates into 'add a handoff please'": handoff-2026-10-02-the-srd-pass-leftovers.md)
    src: 'content/monsters.json wheelwright (the SRD 5.1 Spy; its Stealth +4 by that block since 11-10, 6 before): when Hask falls he runs for the stair (the map\'s exit), dashing; Sneak Attack 2d6 once a turn, the Hand Crossbow +4 1d6+2 30/120 (SRD 5.1, loosed when nothing is in reach: ai.js volley), and Cunning Action as `nimble` (Disengage only; 10-02 runner)', todo: 'Cunning Action\'s Dash and Hide are not read (only Disengage, through nimble)'
  },
  crewman: {
    name: 'Crewman', type: 'humanoid', sheet: 'crewman_p1', cr: '1/2', ac: 11, armor: 'leather armor', hp: 32, speed: 30, size: 1, reach: 5,
    abil: { str: 15, dex: 11, con: 14, int: 10, wis: 10, cha: 11 }, init: 0, perception: 10,
    saves: { str: 2, dex: 0, con: 2, int: 0, wis: 0, cha: 0 },
    attacks: { bar: { name: 'Pry-bar', atk: 4, dice: '1d6', mod: 2, type: 'bludgeoning', reach: 5 } },
    multi: ['bar', 'bar'], packTactics: true, lightKit: 'lantern', src: 'content/monsters.json crewman (the SRD 5.1 Thug); Pack Tactics (SRD 5.1 Thug, 10-02 runner); the Thug\'s heavy crossbow not given: the crew carry pry-bars'
  },
  // holding the stair at the siphon (deep.js S.holdStair): the night crews come down the daytime way
  crewboss: {
    name: 'Crew Boss', type: 'humanoid', sheet: 'crewboss_p1', cr: '1/2', ac: 11, armor: 'leather armor', hp: 32, speed: 30, size: 1, reach: 5,
    abil: { str: 15, dex: 11, con: 14, int: 10, wis: 10, cha: 11 }, init: 0, perception: 10,
    saves: { str: 2, dex: 0, con: 2, int: 0, wis: 0, cha: 0 },
    attacks: { mace: { name: 'Mace', atk: 4, dice: '1d6', mod: 2, type: 'bludgeoning', reach: 5 } },
    multi: 1, packTactics: true, lightKit: 'lantern', src: 'content/monsters.json crewboss (a Thug with one blow); his own figure since 11-15, crewboss_p1 (the art desk\'s 78: the crew boss man with a flanged mace, the lamp at his hip unlit -- tools/folk-costume-sheet.py; Hask\'s hask_p1 before, till his "pasted to the art desk re Crew Boss"); Pack Tactics (SRD 5.1 Thug, 10-02 runner)'
  },
  thug: {
    name: 'Thug', type: 'humanoid', sheet: 'crewman_p1', cr: '1/2', ac: 11, armor: 'leather armor', hp: 32, speed: 30, size: 1, reach: 5,
    abil: { str: 15, dex: 11, con: 14, int: 10, wis: 10, cha: 11 }, init: 0, perception: 10,
    saves: { str: 2, dex: 0, con: 2, int: 0, wis: 0, cha: 0 },
    attacks: {
      mace: { name: 'Mace', atk: 4, dice: '1d6', mod: 2, type: 'bludgeoning', reach: 5 },
      crossbow: { name: 'Heavy Crossbow', atk: 2, dice: '1d10', mod: 0, type: 'piercing', range: [100, 400], ranged: true }
    },
    multi: ['mace', 'mace'], packTactics: true, src: 'SRD 5.1 Thug (CR 1/2); content/monsters.json thug; Pack Tactics (SRD 5.1, 10-02 runner); the Heavy Crossbow +2 1d10 100/400 (SRD 5.1, loosed when nothing is in reach: ai.js volley; 10-02 runner)'
  },
  // the Hex card's two (10-05, Griz: "hired blade alias to sword approved"; the Stable Fighter an 8-bit-only foe, drawn as the Thug's body): the 8-bit's own blocks (content/monsters.json),
  // not the Hired Sword's or the Thug's -- the Blade is CR 1 with 40 HP, so the Hex's hardest bout before Talmok stays so. The Hex fights are the 8-bit's by design (no deep16 option in events.js S.hexCard);
  // these put them in the Pocket DM's pot and on the ladder, and stop the grid refusing a list that names them. The Blade wears the Hired Sword's sheet, the Stable Fighter the Crewman's.
  merc: {
    name: 'Hired Blade', type: 'humanoid', sheet: 'guard_p1', humanoid: true, cr: '1', ac: 14, armor: 'studded leather', hp: 40, speed: 30, size: 1, reach: 5,
    abil: { str: 14, dex: 15, con: 13, int: 12, wis: 11, cha: 13 }, init: 2, perception: 10,
    saves: { str: 2, dex: 2, con: 1, int: 1, wis: 0, cha: 1 },
    attacks: {
      sword: { name: 'Sword', atk: 4, dice: '1d6', mod: 2, type: 'slashing', reach: 5 },
      dagger: { name: 'Dagger', atk: 4, dice: '1d4', mod: 2, type: 'piercing', reach: 5 }
    },
    multi: ['sword', 'dagger'], src: 'content/monsters.json merc (SRD 5.1 Bandit Captain cut down to a merc between contracts: two attacks, 40 HP; Griz 09-27: the blade was harder than Talmok); on the Hired Sword sheet'
  },
  // the will-o'-wisp (10-05, Griz: "lets see how cool wisps can look"; "Let's try code drawn"): the sheet is drawn in code (tools/wisp-sheet.py). SRD 5.1 Will-o'-Wisp, CR 2, Tiny,
  // speed 0, fly 50 (hover). Invisibility is at will, an action, ending on an attack or its Consume Life (SRD; Griz 10-05: "we SRD when we can"). Its four traits since 11-13
  // (js/seep.js, the wisp's own turn S.turn): `fly` (the fliers' wings in every fight, js/flight-ai.js), `incorporeal` (through creatures and objects as difficult terrain, 1d10
  // force if it ends its turn inside an object: js/grid.js), `consume` (Consume Life: a bonus action, one at 0 hit points and alive within 5 ft, CON DC 10 or dead -- for good, and
  // the game is over: Griz, 11-13, "they get a save against consume life, coz - build it and have it end the game 'character was lost the seep'"; `grace`: the seat's call, it
  // takes only one who was already down as its turn began -- a round to get them up) and `glow.vary` (Variable Illumination, a bonus action: bright 20 as it hunts, 5 as it lurks,
  // dim as far again -- the lane's lean; its light goes out with it when it turns invisible, js/light.js L.carried)
  wisp: {
    name: "Will-o'-Wisp", type: 'undead', sheet: 'wisp_p1', cr: '2', ac: 19, hp: 22, speed: 50, fly: 50, hover: true, incorporeal: true, size: 1, reach: 5, darkvision: 120, invisibility: 'atwill',
    glow: { bright: 5, dim: 5, color: 'glow', vary: [5, 20] },
    consume: { what: 'life', name: 'Consume Life', dc: 10, ab: 'con', heal: '3d6', grace: true },
    abil: { str: 1, dex: 28, con: 10, int: 13, wis: 14, cha: 11 }, init: 9, perception: 12,
    saves: { str: -5, dex: 9, con: 0, int: 1, wis: 2, cha: 0 },
    attacks: { shock: { name: 'Shock', atk: 4, dice: '2d8', mod: 0, type: 'lightning', reach: 5 } },
    multi: 1, immune: ['lightning', 'poison'], resist: ['acid', 'cold', 'fire', 'necrotic', 'thunder', 'mundane'],
    condImmune: ['exhaustion', 'grappled', 'paralyzed', 'poisoned', 'prone', 'restrained', 'asleep'],
    src: "SRD 5.1 Will-o'-Wisp (CR 2): Consume Life, Incorporeal Movement, Variable Illumination, fly 50 (hover), Shock, Invisibility -- all read since 11-13 (js/seep.js); Ephemeral has nothing to read here; content/monsters.json wisp; a figure drawn in code (tools/wisp-sheet.py)"
  },
  // THE MIRROR WISP (11-13, ours; Griz: "also make a mirror version that consumes magic (eats spell slots)"): the will-o'-wisp as Mr. Ripples makes things along his road -- the
  // wisp's whole SRD frame (AC 19, 22 HP, fly 50 and hover, Incorporeal Movement, Invisibility, Variable Illumination, Shock) with its hunger turned from life to magic. CONSUME
  // MAGIC, set beside Consume Life word for word: a bonus action, one creature it can see within 5 ft that has a spell slot left, CON DC 10 "against this magic" or its highest
  // slot left is gone, and the mirror wisp regains 1d6 a level of the slot (a 3rd-level slot is Consume Life's own 3d6). Nobody dies of it. It goes for the one with the most
  // magic left (js/seep.js S.turn). The house look: the mirror eye and the ripple over its body; its figure the wisp's, drawn in code in the mirror's silver and violet
  // (tools/mirrorwisp-sheet.py), its light violet. Every number the seat's call, for his overrule
  mirrorwisp: {
    name: 'Mirror Wisp', type: 'undead', sheet: 'mirrorwisp_p1', cr: '2', ac: 19, hp: 22, speed: 50, fly: 50, hover: true, incorporeal: true, size: 1, reach: 5, darkvision: 120, invisibility: 'atwill',
    glow: { bright: 5, dim: 5, color: 'violet', vary: [5, 20] },
    consume: { what: 'magic', name: 'Consume Magic', dc: 10, ab: 'con', healPer: '1d6' },
    abil: { str: 1, dex: 28, con: 10, int: 13, wis: 14, cha: 11 }, init: 9, perception: 12,
    saves: { str: -5, dex: 9, con: 0, int: 1, wis: 2, cha: 0 },
    attacks: { shock: { name: 'Shock', atk: 4, dice: '2d8', mod: 0, type: 'lightning', reach: 5 } },
    multi: 1, immune: ['lightning', 'poison'], resist: ['acid', 'cold', 'fire', 'necrotic', 'thunder', 'mundane'],
    condImmune: ['exhaustion', 'grappled', 'paralyzed', 'poisoned', 'prone', 'restrained', 'asleep'],
    mirrorEye: true, ripple: { region: 'body', every: 130, dur: 54 }, madeStates: true, // (madeStates: withered and charged, drawn in code beside it -- mirrorwisp_emaciated_p1, mirrorwisp_overcharged_p1; js/seep.js, 11-14)
    src: "ours (11-13): the SRD 5.1 Will-o'-Wisp made over by Mr. Ripples -- Consume Magic for Consume Life (a bonus action, within 5 ft, CON DC 10 or the highest spell slot left is eaten; it regains 1d6 a slot level), the mirror eye, the ripple; drawn in code (tools/mirrorwisp-sheet.py) -- SENSES (ours, 11-10): Stealth none, its DEX check (+9), because the SRD Will-o'-Wisp it is made from has no Stealth; passive Perception 12, because the wisp's own: 10 + WIS +2"
  },
  // the three bugs of the 8-bit's Glowseep (10-05, Griz: "Let's try code drawn"; tools/bugs-sheet.py), SRD 5.1 blocks as content/monsters.json has them
  stirge: {
    name: 'Stirge', type: 'beast', sheet: 'stirge_p1', cr: '1/8', ac: 14, hp: 2, speed: 40, fly: 40, size: 1, reach: 5, darkvision: 60,
    abil: { str: 4, dex: 16, con: 11, int: 2, wis: 8, cha: 6 }, init: 3, perception: 9,
    saves: { str: -3, dex: 3, con: 0, int: -4, wis: -1, cha: -2 },
    attacks: { drain: { name: 'Blood Drain', atk: 5, dice: '1d4', mod: 3, type: 'piercing', reach: 5, attach: { dc: 1 }, rides: true, stinger: true } }, // (SRD 5.1: it attaches -- ai.js, a latched stirge drains 1d4+3 at the start of each of its turns and lets go at 10 drained; "a creature can use its action to detach it", so any check serves: dc 1)
    multi: 1, src: 'SRD 5.1 Stirge (CR 1/8, Tiny, fly 40: it flies in every fight since 10-21, js/flight-ai.js); content/monsters.json stirge; the attach is the darkmantle machinery without the blinding (battle.js `stinger`)'
  },
  // THE MIRROR STIRGE (11-13, ours; Griz: "Let's mirror version of the stirge similar (drains spell slots)"): the stirge as Mr. Ripples makes things -- the SRD frame whole (AC 14,
  // 2 HP, fly 40, the bite that attaches), and what it drinks is magic. Latched, at the start of each of its turns it eats the LOWEST spell slot its host has left, and the host
  // loses no blood; a slot counts 5 a level toward the 10 that fills it (two 1st-level slots, or one of 2nd or higher), then it lets go. A host with no slot left it drinks as
  // any stirge does, blood (js/ai.js, the stirge's own branch: `stinger.slots`). It goes for the one with magic (js/seep.js). The look is a STAND-IN: the stirge's own sheet
  // under the mirror ripple, the mirror eye (its art asked of the art desk 11-13: deep16-art-wanted.md, the outbox's ART-MIRROR-STIRGE). The seat's calls, for his overrule
  mirrorstirge: {
    name: 'Mirror Stirge', type: 'beast', sheet: 'mirrorstirge_p1', cr: '1/8', ac: 14, hp: 2, speed: 40, fly: 40, size: 1, reach: 5, darkvision: 60,
    abil: { str: 4, dex: 16, con: 11, int: 2, wis: 8, cha: 6 }, init: 3, perception: 9,
    saves: { str: -3, dex: 3, con: 0, int: -4, wis: -1, cha: -2 },
    attacks: { drain: { name: 'Magic Drain', atk: 5, dice: '1d4', mod: 3, type: 'piercing', reach: 5, attach: { dc: 1 }, rides: true, stinger: true, slots: true } },
    multi: 1, mirrorEye: true, ripple: { region: 'body', every: 130, dur: 54 }, seeksMagic: true, madeStates: true, // (madeStates: its Withered and Charged sheets, mirrorstirge_emaciated_p1 and mirrorstirge_overcharged_p1, the art desk's -- art-wanted 62, cut 11-14 night by tools/mirrorstirge-sheet.py on the Normal's registration; worn by rule, js/seep.js S.stateSheet)
    src: 'ours (11-13): the SRD 5.1 Stirge made over by Mr. Ripples -- latched, it eats the lowest spell slot left each turn (5 a level toward its 10) and no blood, blood only from one with no magic; the mirror eye, the ripple; on its own sheet since 11-13, mirrorstirge_p1 (the art desk\'s ART-143: smoked glass and silver, cut by tools/mirrorstirge-sheet.py) -- SENSES (ours, 11-10): Stealth none, its DEX check (+3), because the SRD Stirge it is made from has no Stealth; passive Perception 9, because it is the stirge, made over: 10 + WIS -1'
  },
  // THE MIRROR WOLF and THE MIRROR WORG (11-13, ours; the makings seat, on Griz's "choose two creatures from each random encounter list to have him mirror-make": the two of
  // the Doors' table, where he makes on days 9 and 11 -- js/world.js W.MADE). THE FAMILY'S RULE, the one the mirror wisp and the mirror stirge were built by: the SRD block
  // whole, and its ONE RIDER turned from the body to the magic -- the same trigger, the same save, the same DC; and one with no magic for it to take gets the original's rider
  // (as the mirror stirge drinks blood from one with no slot). The wolf's bite pulls a body down (STR DC 11 or prone): the mirror wolf's pulls down THE SPELL ITS PREY IS
  // HOLDING -- STR DC 11 or its concentration ends, and it stays on its feet; one holding no spell goes down as under any wolf. The worg's bite does the same at DC 13: the
  // mirror worg's tears out A SPELL NOT YET CAST -- STR DC 13 or the lowest spell slot left is gone, and it stays on its feet; one with no slot goes down as under any worg.
  // The rider is js/seep.js S.mirrorBite, called where battle.js reads the knockdown (`unspell`). The mirror worg goes for the one with magic left (`seeksMagic`); the mirror
  // wolves hunt as a pack does. Their looks (11-13, the cutter of the wolves): the art desk's own pages, a paint-over of its wolf and its worg with Mr. Ripples' starfield fixed in the coat --
  // mirrorwolf_p1 and mirrorworg_p1 (tools/mirrorwolf-sheet.py, tools/mirrorworg-sheet.py); the moving ripple and the mirror eye stay the engine's. Each came in THREE STATES, Normal,
  // Emaciated (three days without magic) and Overcharged: the two others are cut and registered as <sheet>_emaciated_p1 and <sheet>_overcharged_p1 on the same cell and foot, and since
  // 11-14 THEY ARE WORN: Emaciated by a WITHERED one, Overcharged by a CHARGED one (`madeStates`; RULED 11-14 -- js/seep.js THE MADE THINGS' STATES, js/world.js THE MADE
  // THINGS' CLOCK; deep16/?madeshow shows one withered, one fed on screen, one charged). The seat's calls, for his overrule
  mirrorwolf: {
    name: 'Mirror Wolf', type: 'beast', sheet: 'mirrorwolf_p1', cr: '1/4', ac: 13, hp: 11, speed: 40, size: 1, reach: 5,
    abil: { str: 12, dex: 15, con: 12, int: 3, wis: 12, cha: 6 }, init: 2, perception: 13, stealth: 4,
    saves: { str: 1, dex: 2, con: 1, int: -4, wis: 1, cha: -2 },
    attacks: { bite: { name: 'Bite', atk: 4, dice: '2d4', mod: 2, type: 'piercing', reach: 5, prone: 11, unspell: 'conc' } },
    multi: 1, packTactics: true, mirrorEye: true, ripple: { region: 'body', every: 130, dur: 54 }, madeStates: true,
    src: 'ours (11-13): the SRD 5.1 Wolf made over by Mr. Ripples -- the bite\'s knockdown falls on the spell its prey holds (STR DC 11 or its concentration ends, and no fall; one holding no spell is knocked prone as by any wolf); Pack Tactics, Keen Hearing and Smell as the wolf\'s; the mirror eye, the ripple; on its own sheet since 11-13, mirrorwolf_p1 (the art desk\'s Normal state) -- SENSES (ours, 11-10): Stealth +4, because it is the wolf, made over, and the SRD Wolf has Stealth +4; passive Perception 13, because the wolf\'s own: 10 + Perception +3'
  },
  mirrorworg: {
    name: 'Mirror Worg', type: 'monstrosity', sheet: 'mirrorworg_p1', cr: '1/2', ac: 13, hp: 26, speed: 50, size: 2, reach: 5, darkvision: 60,
    abil: { str: 16, dex: 13, con: 13, int: 7, wis: 11, cha: 8 }, init: 1, perception: 14,
    saves: { str: 3, dex: 1, con: 1, int: -2, wis: 0, cha: -1 },
    attacks: { bite: { name: 'Bite', atk: 5, dice: '2d6', mod: 3, type: 'piercing', reach: 5, prone: 13, unspell: 'slot' } },
    multi: 1, mirrorEye: true, ripple: { region: 'body', every: 130, dur: 54 }, seeksMagic: true, madeStates: true,
    src: 'ours (11-13): the SRD 5.1 Worg made over by Mr. Ripples -- the bite\'s knockdown falls on a spell not yet cast (STR DC 13 or the lowest spell slot left is torn out, and no fall; one with no slot is knocked prone as by any worg); Keen Hearing and Smell as the worg\'s; the mirror eye, the ripple; on its own sheet since 11-13, mirrorworg_p1 (the art desk\'s Normal state) -- SENSES (ours, 11-10): Stealth none, its DEX check (+1), because the SRD Worg it is made from has no Stealth; passive Perception 14, because the worg\'s own: 10 + Perception +4'
  },
  firebeetle: {
    name: 'Fire Beetle', type: 'beast', sheet: 'firebeetle_p1', cr: '0', ac: 13, hp: 4, speed: 30, size: 1, reach: 5, blindsight: 30, glow: { bright: 10, dim: 10, color: 'fire' },
    abil: { str: 8, dex: 10, con: 12, int: 1, wis: 7, cha: 3 }, init: 0, perception: 8,
    saves: { str: -1, dex: 0, con: 1, int: -5, wis: -2, cha: -4 },
    attacks: { bite: { name: 'Bite', atk: 1, dice: '1d6', mod: 0, type: 'slashing', reach: 5 } },
    multi: 1, src: 'SRD 5.1 Giant Fire Beetle (CR 0); content/monsters.json firebeetle; Illumination (SRD: bright 10 ft, dim 10 ft more) as `glow`'
  },
  centipede: {
    name: 'Giant Centipede', type: 'beast', sheet: 'centipede_p1', cr: '1/4', ac: 13, hp: 4, speed: 30, climbs: 30, size: 1, reach: 5, blindsight: 30,
    abil: { str: 5, dex: 14, con: 12, int: 1, wis: 7, cha: 3 }, init: 2, perception: 8,
    saves: { str: -3, dex: 2, con: 1, int: -5, wis: -2, cha: -4 },
    attacks: { bite: { name: 'Bite', atk: 4, dice: '1d4', mod: 2, type: 'piercing', reach: 5, save: { ab: 'con', dc: 11, dice: '3d6', type: 'poison', half: false, zero: true } } },
    multi: 1, src: 'SRD 5.1 Giant Centipede (CR 1/4); content/monsters.json centipede; its poison that drops one to 0 hit points leaves them stable, poisoned for an hour and paralyzed while it lasts (`zero`: battle.js attack, since 10-29)'
  },
  stablefighter: {
    name: 'Stable Fighter', type: 'humanoid', sheet: 'crewman_p1', humanoid: true, cr: '1/2', ac: 11, armor: 'leather armor', hp: 32, speed: 30, size: 1, reach: 5,
    abil: { str: 15, dex: 11, con: 14, int: 10, wis: 10, cha: 11 }, init: 0, perception: 10,
    saves: { str: 2, dex: 0, con: 2, int: 0, wis: 0, cha: 0 },
    attacks: { spear: { name: 'Spear', atk: 4, dice: '1d6', mod: 2, type: 'piercing', reach: 5 } },
    multi: ['spear', 'spear'], packTactics: true, src: 'content/monsters.json stablefighter (SRD 5.1 Thug: a stable man the owner wants bled; wiki/the-hex.md), on the Crewman sheet; the Thug\'s Pack Tactics since 11-19 (the forge-smith seat: the crewman and the thug had it, the stable man not -- in the Hex\'s one-on-one bout no ally stands by, so it changes only the Skylights\' four)'
  },
  // the garrison of SÃ³lskaft, out of the Edifice's roof hatch in the Skylights (10-05, Griz: "a solskaft guy 'drilling' soldiers (I think 4?) that group could come out the top door when
  // the first bang hits the skylight"): the 8-bit's Drill-sergeant (content/npcs.json drillmaster) as the SRD 5.1 Veteran, his troopers as the SRD Guard, dwarves (speed 25, darkvision,
  // poison resistance: SRD 5.1 Dwarf). Their looks LPC-composed as the 8-bit's dwarves are (10-05, Griz: "LPC the pop-op dwarves more like the NPC dwarves instead of Duergar"): the troopers
  // on the garrison trooper's sheet (`trooper_p0`, composed 09-27: nasal helm, chainmail, a brown beard -- since 11-12 the art desk's gate watch, `gatewatch_p2`: ART-141-GATE-WATCH-COMBAT, a bare-headed dwarf in mail with a spear, every fight row drawn, tools/gatewatch-fight-sheet.py), the sergeant on his own (`drillsergeant_p0`: a bronze helm, armoured arms, a black beard)
  // THE GARRISON IN THE HOLD'S KIT (11-12, the garrison seat, started by the lanes desk; Griz, as Pyro's folk: "go on the level and kit for pyros folk, with an art request first to fix this
  // portrait (that better not be a battle axe, let's hope not and request one) - and then the combat posings we'll need (world model revision?)"; then "we'll leave off on skylight specific,
  // but go ahead and add the heavy crossbow to the art ask"): every rank off the SRD 5.1's own NPCs (srd/20-npcs.md), the kit off its tables (srd/04-equipment.md: chain mail AC 16 Str 13,
  // a shield +2, the battleaxe 1d8 versatile, the handaxe 1d6 thrown 20/60, the heavy crossbow 1d10 100/400 loading, leather AC 11 + Dex, the shortsword 1d6, the longbow 1d8 150/600),
  // the dwarf off srd/01-races.md (speed 25, darkvision 60, Dwarven Resilience: advantage on saves against poison -- `resilient`, RU.vsPoison -- and resistance to its damage; Dwarven
  // Combat Training: the battleaxe and the handaxe). A CR the SRD gives is the SRD's; a row it does not give takes its CR beside the SRD's own blocks (the DMG's table is not in the SRD),
  // each named in its src. Since 11-13 the art desk's ART-142 (art-wanted section 55): the Trooper and the File Leader fight on `trooper_p2` (battleaxe and shield, the
  // handaxe's `throw` row; tools/trooper-fight-sheet.py), the crossbow Trooper on `trooperxbow_p2` (the heavy crossbow's `shoot` row; tools/trooperxbow-fight-sheet.py),
  // the town's troopers walk on `trooper_p1`; till then they fought on the gate watch's spear. The Skylights' own tools (poles, nets, fire pots) are NOT here, on his "leave off on skylight specific"
  // SOLDIERING (11-20, Griz: "'Soldiering' is the feat name. Give it to the dwarves for now and see if it impacts combat art asks"): `soldiering: true` on the six dwarven
  // troop blocks here -- the gate watch, the trooper, the crossbow trooper, the file leader, the drill-sergeant, the road patrol -- the feat as a trait (js/features.js
  // F.soldiering: WHEEL with a trained friend; the shield wall where a shield is borne; the pike rank). Torvald, a named cleric, is not a troop and is left out
  // THE GATE WATCH: the trooper as he was till 11-12 -- the SRD 5.1 Guard as a dwarf, the spear -- so the gate watch's drawn spear (`gatewatch_p2`) has a row of its own.
  // NO SHIELD since 11-25 (RULED, Griz: "5 - take the shield off", on the cutter seat cutter-1125's find that his drawn figure, ART-141, holds the spear in both hands and
  // bears no shield while the block gave him the Guard's): AC 14, the chain shirt 13 + DEX 1, so he no longer stands in a shield wall (js/features.js F.bearsShield);
  // his Soldiering stays (WHEEL with a trained friend). CR 1/8 kept: the Guard's own, two AC under it
  gatewatch: {
    name: 'Gate Watch', type: 'humanoid', sheet: 'gatewatch_p2', humanoid: true, soldiering: true, cr: '1/8', ac: 14, metalArmor: 'chain shirt', hp: 11, speed: 25, size: 1, reach: 5, darkvision: 60,
    abil: { str: 13, dex: 12, con: 12, int: 10, wis: 11, cha: 10 }, init: 1, perception: 12,
    saves: { str: 1, dex: 1, con: 1, int: 0, wis: 0, cha: 0 },
    attacks: { spear: { name: 'Spear', atk: 3, dice: '1d6', mod: 1, type: 'piercing', reach: 5 } },
    multi: 1, resist: ['poison'], poisonAdv: true /* (Dwarven Resilience, SRD 5.1: advantage on saves against poison -- js/rules.js RU.poisonAdv; till 11-25 the duergar's `resilient`, every spell save at advantage: the bestiary lane 11-22, his "43 - yes") */, src: 'SRD 5.1 Guard (CR 1/8: AC 16 chain shirt and shield, 11 HP, the spear +3 1d6+1) without its shield (AC 14: his drawn figure bears none, RULED 11-25 "5 - take the shield off"), a dwarf of the garrison at the gate; the trooper\'s row before 11-12 (content/npcs.json gatewatch)'
  },
  // THE TROOPER, the rank and file: the Guard's body (srd/20-npcs.md: STR 13 DEX 12 CON 12, 11 HP, +3 to hit) in the hold's kit -- chain mail and a shield, AC 18; the battleaxe in one hand,
  // +3 1d8+1; two handaxes to throw, +3 1d6+1 20/60, two and then none (battle.js spendThrow). CR 1/4, set beside the SRD's blocks: the Guard (1/8) is this body at AC 16 and 1d6+1; the
  // Hobgoblin (1/2) is the same 11 HP and +3, AC 18 chain mail and shield, the longsword 1d8+1 -- and Martial Advantage's 2d6 besides, which the trooper has not; between them, 1/4
  trooper: {
    name: 'Trooper', type: 'humanoid', sheet: 'trooper_p2', humanoid: true, soldiering: true, cr: '1/4', ac: 18, metalArmor: 'chain mail', shield: true, hp: 11, speed: 25, size: 1, reach: 5, darkvision: 60,
    abil: { str: 13, dex: 12, con: 12, int: 10, wis: 11, cha: 10 }, init: 1, perception: 12,
    saves: { str: 1, dex: 1, con: 1, int: 0, wis: 0, cha: 0 },
    attacks: {
      battleaxe: { name: 'Battleaxe', atk: 3, dice: '1d8', mod: 1, type: 'slashing', reach: 5 },
      handaxe: { name: 'Thrown Handaxe', atk: 3, dice: '1d6', mod: 1, type: 'slashing', range: [20, 60], ranged: true, count: 2, row: 'throw' } // (two; thrown, gone -- battle.js spendThrow; trooper_p2's `throw` row, the axe let go on frame 4, 11-13)
    },
    multi: 1, resist: ['poison'], poisonAdv: true,
    src: 'SRD 5.1 Guard (CR 1/8) as a dwarf in the hold\'s kit (11-12): chain mail and a shield AC 18, the battleaxe +3 1d8+1, two handaxes thrown +3 1d6+1 20/60 (srd/04-equipment.md); CR 1/4 beside the Guard and the Hobgoblin; content/npcs.json drill1-4 (the Troopers)'
  },
  // THE PIKE TROOPER (11-20; RULED 11-19, Griz on the seat road-art-1119's kit table and its pike trooper for the pike wall's second rank, "1. yes to both"; wired 11-20 on his
  // "we're holding off wiring the pike guys on the soldiering or?"; art-wanted 93, deep16-art-in-hand.md): the trooper's body (the SRD 5.1 Guard as a dwarf of the hold) with one
  // ash pike and no shield -- chain mail, AC 16; the SRD's pike two-handed, heavy, reach 10 ft, +3 1d10+1 piercing (STR 13). Trained in Soldiering as the dwarven troops are ("Give
  // it to the dwarves for now"): behind a set shield it strikes through the wall at no penalty and thrusts when the wall pushes, its sheet's `pikerank` row (js/features.js). The
  // formation seat's calls where the kit table is silent: no thrown handaxes (both hands on the pike); CR 1/4 as the trooper (the same 11 HP and +3, a heavier blow, 2 less AC);
  // no sidearm. His sheet trooperpike_p2 (the cutter's 2f16d202); his portrait the generic dwarf's `pikeman` (pt_dwarf), for when he speaks -- no fight wears a foe's portrait
  trooperpike: {
    name: 'Pike Trooper', type: 'humanoid', sheet: 'trooperpike_p2', humanoid: true, soldiering: true, cr: '1/4', ac: 16, metalArmor: 'chain mail', hp: 11, speed: 25, size: 1, reach: 10, darkvision: 60, // (reach 10: the pike's, its opportunity attacks too -- SRD 5.1 Reach)
    abil: { str: 13, dex: 12, con: 12, int: 10, wis: 11, cha: 10 }, init: 1, perception: 12,
    saves: { str: 1, dex: 1, con: 1, int: 0, wis: 0, cha: 0 },
    attacks: {
      pike: { name: 'Pike', atk: 3, dice: '1d10', mod: 1, type: 'piercing', reach: 10, kind: 'pike', props: ['heavy', 'reach', 'two-handed'] },
      handaxe: { name: 'Thrown Handaxe', atk: 3, dice: '1d6', mod: 1, type: 'slashing', range: [20, 60], ranged: true, count: 2 } // (two, as the Trooper's; thrown, gone -- 12-02, Griz, on a set pike throwing from the rank: "a handaxe in the kit sounds like something pyro would approve"; SRD handaxe 1d6 20/60, +3 as the Trooper's; no row of its own on trooperpike_p2: the sheet's attack plays)
    },
    multi: 1, resist: ['poison'], poisonAdv: true, portrait: { sheet: 'pt_dwarf', row: 'pikeman' },
    src: 'SRD 5.1 Guard (CR 1/8) as a dwarf in the hold\'s kit, the second rank of the pike wall (11-20): chain mail AC 16, no shield, the pike +3 1d10+1 reach 10 ft (srd/04-equipment.md: two-handed, heavy, reach); CR 1/4 as the trooper; art-wanted 93'
  },
  // THE CROSSBOW TROOPER (the first two out of the falls carry crossbows -- 10-05, Griz: "at least the first two out ... should have crossbows and bolts"): the trooper with the shield slung
  // on his back (no shield bonus: chain mail, AC 16), the HEAVY crossbow two-handed (11-12, the hold's kit; srd/04-equipment.md: 1d10, 100/400, loading -- one bolt an action, whatever the
  // attacks) at the Guard's +3 (DEX 12, proficient: 1d10+1, as the SRD Veteran's own +3 1d10+1), the battleaxe for one who makes the top. CR 1/4 as the trooper: the Thug's heavy crossbow
  // +2 1d10 in an AC 11 CR 1/2 body of 32 HP; this one has AC 16 and 11 HP
  trooperxbow: { // (named "Crossbow Trooper" since 11-25, as the Pike Trooper is named -- Griz: "40 - yes", on the Pocket DM lane's 11-22 lean: the two Troopers read apart on every screen; "Trooper" till then)
    name: 'Crossbow Trooper', type: 'humanoid', sheet: 'trooperxbow_p2', humanoid: true, soldiering: true, cr: '1/4', ac: 16, metalArmor: 'chain mail', hp: 11, speed: 25, size: 1, reach: 5, darkvision: 60,
    abil: { str: 13, dex: 12, con: 12, int: 10, wis: 11, cha: 10 }, init: 1, perception: 12,
    saves: { str: 1, dex: 1, con: 1, int: 0, wis: 0, cha: 0 },
    attacks: {
      battleaxe: { name: 'Battleaxe', atk: 3, dice: '1d8', mod: 1, type: 'slashing', reach: 5 },
      crossbow: { name: 'Heavy Crossbow', atk: 3, dice: '1d10', mod: 1, type: 'piercing', ranged: true, range: [100, 400], loading: true, row: 'shoot' } // (one shot a turn: ai.js volley, no ranged Multiattack; trooperxbow_p2's `shoot` row, loosed on frame 4, 11-13 -- then its `span` row in the same turn, a look only: js/battle.js the span after the shot)
    },
    multi: 1, resist: ['poison'], poisonAdv: true,
    standShoot: true, // (no one in its reach as its turn starts: it holds its ground and looses, the axe for one who comes to it -- RULED 11-22, Griz: "Yes to the crossbowmen question"; js/ai.js brute)
    src: 'SRD 5.1 Guard (CR 1/8) as a dwarf in the hold\'s kit (11-12): chain mail AC 16 (the shield slung), the heavy crossbow +3 1d10+1 100/400 loading, the battleaxe +3 1d8+1 (srd/04-equipment.md); CR 1/4 as the trooper; content/npcs.json drill1-4 (the Troopers)'
  },
  // THE FILE LEADER, over one to four troopers (11-12): between the Guard and the Veteran, built of SRD pieces only -- the SRD 5.1 Thug's body (srd/20-npcs.md: STR 15 DEX 11 CON 14
  // INT 10 WIS 10 CHA 11, 32 HP 5d8+10, Multiattack "two melee attacks" at +4) without its Pack Tactics (an enforcer's, not a drilled file's), in the trooper's kit (chain mail and a
  // shield AC 18 -- STR 15 carries chain mail's Str 13 -- the battleaxe +4 1d8+2, two handaxes +4 1d6+2 20/60), the dwarf. CR 1, beside the SRD's: the Thug (1/2) is these HP and two
  // blows at AC 11; the Knight (3) is AC 18 with 52 HP and two 2d6+3 blows; the Bugbear (1) is AC 16, 27 HP, one 2d8+2 blow -- the file leader stands with the Bugbear
  fileleader: {
    name: 'File Leader', type: 'humanoid', sheet: 'trooper_p2', humanoid: true, soldiering: true, commander: true, cr: '1', ac: 18, metalArmor: 'chain mail', shield: true, hp: 32, speed: 25, size: 1, reach: 5, darkvision: 60,
    abil: { str: 15, dex: 11, con: 14, int: 10, wis: 10, cha: 11 }, init: 0, perception: 10,
    saves: { str: 2, dex: 0, con: 2, int: 0, wis: 0, cha: 0 },
    attacks: {
      battleaxe: { name: 'Battleaxe', atk: 4, dice: '1d8', mod: 2, type: 'slashing', reach: 5 },
      handaxe: { name: 'Thrown Handaxe', atk: 4, dice: '1d6', mod: 2, type: 'slashing', range: [20, 60], ranged: true, count: 2, row: 'throw' }
    },
    multi: ['battleaxe', 'battleaxe'], resist: ['poison'], poisonAdv: true,
    src: 'SRD 5.1 Thug (CR 1/2) for the body (32 HP, two melee attacks at +4; no Pack Tactics) as a dwarf in the trooper\'s kit (11-12): chain mail and a shield AC 18, the battleaxe +4 1d8+2, two handaxes +4 1d6+2 20/60; CR 1 beside the Thug, the Bugbear and the Knight; on the trooper\'s battleaxe sheet (trooper_p2, 11-13) till a look of his own'
  },
  // THE DRILL-SERGEANT: the SRD 5.1 Veteran as he is (srd/20-npcs.md: AC 17 splint, 58 HP, Multiattack two longswords "If it has a shortsword drawn, it can also make a shortsword
  // attack", the longsword +5 1d8+3, the shortsword +5 1d6+3, the heavy crossbow +3 1d10+1 100/400) -- till 11-12 he carried the longswords alone; the garrison seat gave him the
  // block's shortsword and heavy crossbow (one bolt a turn: no ranged Multiattack)
  drillsergeant: {
    name: 'Drill-sergeant', type: 'humanoid', sheet: 'drillsergeant_p0', humanoid: true, soldiering: true, commander: true, cr: '3', ac: 17, metalArmor: 'splint', hp: 58, speed: 25, size: 1, reach: 5, darkvision: 60,
    abil: { str: 16, dex: 13, con: 14, int: 10, wis: 11, cha: 10 }, init: 1, perception: 12,
    saves: { str: 3, dex: 1, con: 2, int: 0, wis: 0, cha: 0 },
    attacks: {
      longsword: { name: 'Longsword', atk: 5, dice: '1d8', mod: 3, type: 'slashing', reach: 5 },
      shortsword: { name: 'Shortsword', atk: 5, dice: '1d6', mod: 3, type: 'piercing', reach: 5 },
      crossbow: { name: 'Heavy Crossbow', atk: 3, dice: '1d10', mod: 1, type: 'piercing', ranged: true, range: [100, 400], loading: true }
    },
    multi: ['longsword', 'longsword', 'shortsword'], resist: ['poison'], poisonAdv: true,
    src: 'SRD 5.1 Veteran (CR 3: AC 17, 58 HP; Multiattack two longswords +5 1d8+3 and the shortsword +5 1d6+3; the heavy crossbow +3 1d10+1 100/400 -- the last two his since 11-12), a dwarf; content/npcs.json drillmaster'
  },
  // THE ROAD PATROL (11-12, the garrison seat): the SRD 5.1 Scout as a dwarf (srd/20-npcs.md: AC 13 leather, 16 HP, Perception +5 (passive 15), Stealth +6, Keen Hearing and Sight,
  // Multiattack two melee or two ranged, the shortsword +4 1d6+2, the longbow +4 1d8+2 150/600; CR 1/2), speed 25, darkvision 60, Dwarven Resilience as the troopers. Its own look
  // since 11-13: the art desk's road patrol, roadpatrol_p2 (art-wanted section 56; tools/roadpatrol-fight-sheet.py) -- the shortsword stab and the longbow's `shoot`
  roadpatrol: {
    name: 'Road Patrol', type: 'humanoid', sheet: 'roadpatrol_p2', humanoid: true, soldiering: true, cr: '1/2', ac: 13, armor: 'leather armor', hp: 16, speed: 25, size: 1, reach: 5, darkvision: 60,
    // (11-20, Griz on its STR 11 under Soldiering's 13: "what's their stat total? If under 70 bring up to 70, else 'change recruitment standards' such that the troops on the road
    // were the ones capable of the training" -- 72, so the road's recruits are the strong ones: the Scout's STR 11 and WIS 13 swapped, the saves with them, Perception +4 (passive 14))
    abil: { str: 13, dex: 14, con: 12, int: 11, wis: 11, cha: 11 }, init: 2, perception: 14, stealth: 6, keen: 'hearing and sight', srdDiffers: 'STR 13, WIS 11, passive Perception 14: his recruitment standards, 11-20',
    saves: { str: 1, dex: 2, con: 1, int: 0, wis: 0, cha: 0 },
    attacks: {
      shortsword: { name: 'Shortsword', atk: 4, dice: '1d6', mod: 2, type: 'piercing', reach: 5 },
      longbow: { name: 'Longbow', atk: 4, dice: '1d8', mod: 2, type: 'piercing', ranged: true, range: [150, 600], row: 'shoot' } // (roadpatrol_p2's `shoot`, loosed on frame 4; the Shortsword plays its `attack`, the stab -- 11-13)
    },
    multi: ['shortsword', 'shortsword'], rangedMulti: ['longbow', 'longbow'], resist: ['poison'], poisonAdv: true,
    src: 'SRD 5.1 Scout (CR 1/2: AC 13 leather, 16 HP, Perception +5, Stealth +6, Keen Hearing and Sight, two shortswords +4 1d6+2 or two longbow arrows +4 1d8+2 150/600) as a dwarf of the road; on its own drawn sheet (roadpatrol_p2, 11-13)'
  },
  robber: {
    name: 'Night Crew', type: 'humanoid', sheet: 'wheelwright_p1', cr: '1/8', ac: 12, armor: 'leather armor', hp: 11, speed: 30, size: 1, reach: 5,
    abil: { str: 11, dex: 12, con: 12, int: 10, wis: 10, cha: 10 }, init: 1, perception: 10,
    saves: { str: 0, dex: 1, con: 1, int: 0, wis: 0, cha: 0 },
    attacks: { knife: { name: 'Knife', atk: 3, dice: '1d4', mod: 1, type: 'piercing', reach: 5 } },
    multi: 1, lightKit: 'lantern', /* (the night crew's light is a hooded lantern, SRD 5.1 -- js/aidark.js, 11-13) */ src: 'content/monsters.json robber (the SRD 5.1 Bandit with a knife)'
  },
  // ------------------------------------------------------------------ batch five (09-27): the snared lad, the grick den, the bulette, the cloaker, the wagon yard
  wolfspider: {
    name: 'Wolf Spider', type: 'beast', sheet: 'wolfspider_p1', cr: '1/4', ac: 13, hp: 11, speed: 40, climbs: 40, size: 1, reach: 5, darkvision: 60, blindsight: 10,
    abil: { str: 12, dex: 16, con: 13, int: 3, wis: 12, cha: 4 }, init: 3, perception: 13, stealth: 7,
    saves: { str: 1, dex: 3, con: 1, int: -4, wis: 1, cha: -3 },
    attacks: { bite: { name: 'Bite', atk: 3, dice: '1d6', mod: 1, type: 'piercing', reach: 5, save: { ab: 'con', dc: 11, dice: '2d6', type: 'poison', half: true, zero: true } } },
    multi: 1, webWalker: true, webSense: true, spiderClimb: true, src: 'SRD 5.1 Giant Wolf Spider (CR 1/4); content/monsters.json wolfspider' // (Spider Climb flagged 12-08, art 118)
  },
  // THE SPIDER (2026-12-08, the cutter seat cut119-1208, on the lanes desk's brief and Griz's "do the request for all of them, as well as the requests for the ones not in
  // the game" -- art-wanted 119): the SRD 5.1 Spider (srd/19-misc-creatures.md), its sheet tools/spider-sheet.py (the art desk's SPIDER-P1-119). A Pocket DM addition, unmet
  // in the story till it needs one (his 11-15 word): IN NO FIGHT, ON NO TABLE -- on the BEASTS shelf at CR 0 (10 sp); the pocket's random pot leaves CR 0 out. Tiny
  // (`sizeClass: 'T'`, js/battle.js Battle.sizeCat). Its Spider Climb, Web Sense and Web Walker the giant spider's flags; its `cling` row the wall face's
  spider: {
    name: 'Spider', type: 'beast', sheet: 'spider_p1', cr: '0', ac: 12, hp: 1, speed: 20, climbs: 20, size: 1, sizeClass: 'T', reach: 5, darkvision: 30,
    abil: { str: 2, dex: 14, con: 8, int: 1, wis: 10, cha: 2 }, init: 2, perception: 10, stealth: 4,
    saves: { str: -4, dex: 2, con: -1, int: -5, wis: 0, cha: -4 },
    attacks: { bite: { name: 'Bite', atk: 4, dice: '1d1', mod: 0, type: 'piercing', reach: 5, save: { ab: 'con', dc: 9, dice: '1d4', type: 'poison' } } },
    multi: 1, webWalker: true, webSense: true, spiderClimb: true,
    src: 'SRD 5.1 Spider (CR 0, 10 XP, Tiny beast; AC 12, 1 HP (1d4-1), speed 20, climb 20; STR 2 DEX 14 CON 8 INT 1 WIS 10 CHA 2; Stealth +4; darkvision 30, passive Perception 10): Bite +4, reach 5, 1 piercing (1d1), and a DC 9 CON save or 1d4 poison (none on a success); Spider Climb (its climb speed, and no blow shakes it off a face, as the giant spider), Web Sense, Web Walker -- the giant spider\'s readings (10-05 night)'
  },
  grick: {
    name: 'Grick', type: 'monstrosity', sheet: 'grick_p1', cr: '2', ac: 14, hp: 27, speed: 30, climbs: 30, size: 1, reach: 5, darkvision: 60,
    abil: { str: 14, dex: 14, con: 11, int: 3, wis: 14, cha: 5 }, init: 2, perception: 12,
    saves: { str: 2, dex: 2, con: 0, int: -4, wis: 2, cha: -3 },
    attacks: { tentacles: { name: 'Tentacles', atk: 4, dice: '2d6', mod: 2, type: 'slashing', reach: 5 }, beak: { name: 'Beak', atk: 4, dice: '1d6', mod: 2, type: 'piercing', reach: 5, afterHit: 'tentacles' } },
    multi: ['tentacles', 'beak'], resist: ['mundane'],
    src: 'SRD 5.1 Grick (CR 2): its tentacles, then its beak only if they hit and at the one they hit (ai.js afterHit, 10-02; before, the beak went at anyone, hit or miss); resists bludgeoning, piercing and slashing from non-magical weapons (read: battle.js); Stone Camouflage as starting hidden (the fight\'s foe: hidden)'
  },
  bulette: {
    name: 'Bulette', type: 'monstrosity', sheet: 'bulette_p2', cr: '5', ac: 17, hp: 94, speed: 40, size: 2, reach: 5, darkvision: 60, blindsight: 60, tremor: true, // (tremor: its 60 ft is the SRD's tremorsense -- nothing aloft, magic.js seeWhy, 10-08)
    abil: { str: 19, dex: 11, con: 21, int: 2, wis: 10, cha: 5 }, init: 0, perception: 16,
    saves: { str: 4, dex: 0, con: 5, int: -4, wis: 0, cha: -3 },
    attacks: { bite: { name: 'Bite', atk: 7, dice: '4d12', mod: 4, type: 'piercing', reach: 5 } },
    multi: 1, leap: { dc: 16, abs: ['str', 'dex'], dmg: [['3d6+4', 'bludgeoning'], ['3d6+4', 'slashing']], targets: 2, range: 40, recharge: 5 }, burrow: 40, // (Deadly Leap, SRD 5.1: DC 16 STR or DEX, the target's choice; 3d6+4 bludgeoning plus 3d6+4 slashing, half on a save -- js/ai.js leap, 10-02 runner)
    shark: true, // (12-08, Griz: "have the bullette combat AI reworked as you describe" -- js/ai.js shark: under, the leap of 15-30 ft onto the tightest clump, the bite on one flat, under again, off the stone, and to the death -- RULED 12-08, "let's call it too stupid to run and make it fight to the death"; the Deadly Leap there as the SRD has it, every creature in its space and no recharge -- `targets` and `recharge` below are the old burrower's, read only when it is held and fights by brute)
    diveAfter: true, // (up, the bite, and under again with the move it has left -- the opportunity attacks of those beside it first: js/ai.js diveAfter, 10-02; Griz, 10-01d: "If the mechanics allow it and a smart player or AI would do it, we'll allow it" -- READY is the answer, js/battle.js exec ready)
    src: 'SRD 5.1 Bulette (CR 5, Large; burrow 40 ft: js/ai.js burrower, 10-01d; it bites and dives when it has the move left, 10-02, handoff-2026-10-01-the-tendrils-and-ready: js/ai.js diveAfter); content/monsters.json bulette (its Deadly Leap by the SRD since 10-02: DC 16 STR or DEX, the target chooses; 3d6+4 bludgeoning plus 3d6+4 slashing, two of them, half and no prone on a save; recharge 5-6; it lands beside its mark, so no one is in its space to push out)'
  },
  // the ankheg (10-22, the monster cutter seat's second run, on Griz's "spin up an one-at-a-time art cutter that goes until we're out"; asked
  // 10-08 as "a creature a biome", the plains -- deep16-srd-not-yet.md): the SRD 5.1 Ankheg from the mechanics the grid has; its sheet
  // tools/ankheg-sheet.py (the art desk's ART-10 SE and NE, ART-53 S, E and N). Its Acid Spray on the breath rule (10-22, the third run); its bite
  // only at the one it holds, with advantage, and its AC 11 while prone since 10-28 (js/monsterrules.js, the grid's rules seat on Griz's "Start the seat").
  ankheg: {
    name: 'Ankheg', type: 'monstrosity', sheet: 'ankheg_p1', cr: '2', ac: 14, hp: 39, speed: 30, size: 2, reach: 5, darkvision: 60, blindsight: 60, tremor: true, // (tremor: its 60 ft is the SRD's tremorsense, the bulette's way)
    abil: { str: 17, dex: 11, con: 13, int: 1, wis: 13, cha: 6 }, init: 0, perception: 11,
    saves: { str: 3, dex: 0, con: 1, int: -5, wis: 1, cha: -2 },
    attacks: { bite: { name: 'Bite', atk: 5, dice: '2d6', mod: 3, type: 'slashing', extra: '1d6', extraType: 'acid', reach: 5, grapple: { dc: 13, max: 1, size: 'L', only: true, bitesHeld: true } } }, // (bitesHeld: "Until this grapple ends, the ankheg can bite only the grappled creature and has advantage on attack rolls to do so" -- js/monsterrules.js, 10-28)
    breath: { name: 'Acid Spray', shape: 'line', ft: 30, ab: 'dex', dc: 13, dice: '3d6', type: 'acid', recharge: 6, notHolding: true }, // (SRD 5.1 Acid Spray, Recharge 6: a line 30 ft long and 5 ft wide, DC 13 DEX, 3d6 acid, half on a save, only with no creature grappled -- js/traits.js M.breathe, M.breathHeld; 10-22, the lane's §36)
    proneAC: 11, // ("Armor Class 14 (natural armor), 11 while prone" -- js/monsterrules.js RU.ac, 10-28)
    multi: 1, burrow: 10, walkWithin: 30, // (its dig is 10 ft a turn against a 30-ft walk: it walks to one it can reach this turn, else goes under and comes up beside them -- js/ai.js burrower; the xorn's walkWithin)
    src: 'SRD 5.1 Ankheg (CR 2, Large; AC 14, 39 HP, speed 30, burrow 10 ft; darkvision and tremorsense 60 ft): its Bite +5, 2d6+3 slashing plus 1d6 acid, a Large or smaller target grappled (escape DC 13; grappled, not restrained -- the chuul pincer `only`); burrow 10 ft (js/ai.js burrower: it walks to one within 30 ft, else digs). Its Acid Spray (recharge 6: a line 30 ft long and 5 ft wide, DC 13 DEX, 3d6 acid, half on a save, only with no creature grappled) on the grid breath rule since 10-22 (js/traits.js M.breathe, notHolding). Since 10-28 by the block (js/monsterrules.js): while it holds one it bites only that one, with advantage, and takes no opportunity bite at another; AC 11 while prone'
  },
  // the winter wolf (10-22, the monster cutter seat's third run, on Griz's "close the desk but have the cutter run us out of usage for the
  // week. See y'all tueday"; asked 10-08 among "a creature a biome": deep16-srd-not-yet.md): the SRD 5.1 Winter Wolf from the mechanics the
  // grid has; its sheet tools/winterwolf-sheet.py (the art desk's ART-11 SE and NE, ART-54 S, E and N), its Cold Breath a row of its own.
  winterwolf: {
    name: 'Winter Wolf', type: 'monstrosity', sheet: 'winterwolf_p1', cr: '3', ac: 13, hp: 75, speed: 50, size: 2, reach: 5,
    abil: { str: 18, dex: 13, con: 14, int: 7, wis: 12, cha: 8 }, init: 1, perception: 15, stealth: 3,
    saves: { str: 4, dex: 1, con: 2, int: -2, wis: 1, cha: -1 },
    attacks: { bite: { name: 'Bite', atk: 6, dice: '2d6', mod: 4, type: 'piercing', reach: 5, prone: 14 } },
    breath: { name: 'Cold Breath', shape: 'cone', ft: 15, ab: 'dex', dc: 12, dice: '4d8', type: 'cold', recharge: 5 }, // (SRD 5.1 Cold Breath, Recharge 5-6: a 15-ft cone, DC 12 DEX, 4d8 cold, half on a save -- js/traits.js M.breathe, its sheet's breath row)
    multi: 1, packTactics: true, keenSenses: true, immune: ['cold'],
    exhale: 'frost', // (its breath on the air, the engine's: js/looks.js LK.exhale, from where the art desk's idle puffs left its nose -- the drawn puffs and its Cold Breath row's drawn cone off, on Griz's "1-3 leans", 11-15; the cone itself M.breathe's bloom on the squares)
    src: 'SRD 5.1 Winter Wolf (CR 3, Large; AC 13, 75 HP, speed 50; Perception +5, Stealth +3; immune to cold): its Bite +6, 2d6+4 piercing, DC 14 STR or prone (the worg way); Cold Breath on the grid breath rule (recharge 5-6, a 15-ft cone, DC 12 DEX, 4d8 cold, half on a save); Pack Tactics; Keen Hearing and Smell as GreyFang has it (advantage on the roll to find one hidden, battle.js). Not on the grid, a plain stand-in: Snow Camouflage (advantage on Stealth to hide in snowy terrain) -- the grid has no snow to hide in'
  },
  // THE COCKATRICE (11-15, the cutter-fresh-1115 seat, on the lanes desk's queue; the art desk's COCKATRICE-DEEP16-SOURCES, a new creature with no art-wanted section):
  // the SRD 5.1 Cockatrice as written, cut into cockatrice_p1 (tools/cockatrice-sheet.py). Its Bite begins the stone: atk.petrify (js/battle.js, built for it 10-08).
  // ON NO TABLE: where it is met is his word. Benched: mode=cockatrice1115; ?show=cockatrice
  cockatrice: {
    name: 'Cockatrice', type: 'monstrosity', sheet: 'cockatrice_p1', cr: '1/2', ac: 11, hp: 27, speed: 20, fly: 40, size: 1, reach: 5, darkvision: 60,
    abil: { str: 6, dex: 12, con: 12, int: 2, wis: 13, cha: 5 }, init: 1, perception: 11,
    saves: { str: -2, dex: 1, con: 1, int: -4, wis: 1, cha: -3 },
    attacks: { bite: { name: 'Bite', atk: 3, dice: '1d4', mod: 1, type: 'piercing', reach: 5, petrify: { dc: 11 } } },
    multi: 1,
    src: 'SRD 5.1 Cockatrice (CR 1/2, 100 XP; Small monstrosity, unaligned): AC 11, 27 HP (6d6 + 6), speed 20, fly 40; STR 6 DEX 12 CON 12 INT 2 WIS 13 CHA 5; darkvision 60, passive Perception 11; Bite +3, 1d4 + 1 piercing, and DC 11 CON against being magically petrified: on a failure it begins to turn to stone and is restrained, the save again at the end of its next turn (js/grimoire.js M.stoneBegin)'
  },
  // THE ICE MEPHIT (11-15, the cutter-fresh-1115 seat, on the lanes desk's queue; the art desk's ICE-MEPHIT-DEEP16-SOURCES, a new creature with no art-wanted section):
  // the SRD 5.1 Ice Mephit on the grid's rules, cut as drawn into icemephit_p1 (tools/icemephit-sheet.py). False Appearance its `still` row (the shard) till it acts; Frost
  // Breath the cone rule (`breath`, M.breathe). NOT ON THE GRID: Death Burst (its `hurt` row shatters; the 5-ft burst's damage is not dealt) and its innate Fog Cloud
  // 1/day. ON NO TABLE: where it is met is his word. Benched: mode=icemephit1115; ?show=icemephit
  icemephit: {
    name: 'Ice Mephit', type: 'elemental', sheet: 'icemephit_p1', cr: '1/2', ac: 11, hp: 21, speed: 30, fly: 30, size: 1, reach: 5, darkvision: 60,
    abil: { str: 7, dex: 13, con: 10, int: 9, wis: 11, cha: 12 }, init: 1, perception: 12, stealth: 3,
    saves: { str: -2, dex: 1, con: 0, int: -1, wis: 0, cha: 1 },
    attacks: { claws: { name: 'Claws', atk: 3, dice: '1d4', mod: 1, type: 'slashing', extra: '1d4', extraType: 'cold', reach: 5 } },
    breath: { name: 'Frost Breath', shape: 'cone', ft: 15, ab: 'dex', dc: 10, dice: '2d4', type: 'cold', recharge: 6 }, // (SRD 5.1 Frost Breath, Recharge 6: a 15-ft cone, DC 10 DEX, 2d4 cold, half on a save)
    multi: 1, vulnerable: ['bludgeoning', 'fire'], immune: ['cold', 'poison'], condImmune: ['poisoned'],
    src: 'SRD 5.1 Ice Mephit (CR 1/2, 100 XP; Small elemental, neutral evil): AC 11, 21 HP (6d6), speed 30, fly 30; STR 7 DEX 13 CON 10 INT 9 WIS 11 CHA 12; Perception +2, Stealth +3, darkvision 60; vulnerable to bludgeoning and fire, immune to cold and poison and the poisoned condition; Claws +3, 1d4 + 1 slashing plus 1d4 cold; Frost Breath (Recharge 6), a 15-ft cone, DC 10 DEX, 2d4 cold, half on a save; False Appearance (its still row till it acts). Not on the grid yet: Death Burst (dying, each creature within 5 ft DC 10 DEX or 1d8 slashing -- its row plays, no damage) and Innate Spellcasting, fog cloud 1/day'
  },
  // THE VIOLET FUNGUS (11-15, the cutter-fresh-1115 seat, on the lanes desk's queue; asked in art-wanted section 4, a creature for each biome -- the 10-08 scout's lean the
  // Guano Galleries, deep16-srd-not-yet.md section 6): the SRD 5.1 Violet Fungus as written, on the art desk's ART-15 (10-10, uncut till now) cut into violetfungus_p1
  // (tools/violetfungus-sheet.py, one view). False Appearance its `still` row till it acts (js/ui.js); its Multiattack 1d4 Rotting Touches (`multiDice`, js/ai.js).
  // ON NO TABLE: where it is met is his word. Benched: mode=violetfungus1115; ?show=violetfungus
  violetfungus: {
    name: 'Violet Fungus', type: 'plant', sheet: 'violetfungus_p1', cr: '1/4', ac: 5, hp: 18, speed: 5, size: 1, reach: 10, blindsight: 30, blind: true,
    abil: { str: 3, dex: 1, con: 10, int: 1, wis: 3, cha: 1 }, init: -5, perception: 6,
    saves: { str: -4, dex: -5, con: 0, int: -5, wis: -4, cha: -5 },
    attacks: { touch: { name: 'Rotting Touch', atk: 2, dice: '1d8', mod: 0, type: 'necrotic', reach: 10, row: 'touch' } },
    multi: 1, multiDice: '1d4', condImmune: ['blinded', 'deafened', 'frightened'],
    src: 'SRD 5.1 Violet Fungus (CR 1/4, 50 XP; Medium plant, unaligned): AC 5, 18 HP (4d8), speed 5; STR 3 DEX 1 CON 10 INT 1 WIS 3 CHA 1; blindsight 30 (blind beyond), passive Perception 6; immune to blinded, deafened, frightened; False Appearance (motionless, an ordinary fungus: its still row till it acts); Multiattack, 1d4 Rotting Touch attacks (+2, reach 10, 1d8 necrotic)'
  },
  // THE HELL HOUND (11-15, the cutter-fresh-1115 seat, on the lanes desk's queue; asked in art-wanted section 64, one for each empty shelf -- Griz: "let's get one in
  // each column and not waste art dept usage due to lack of input"): the SRD 5.1 Hell Hound as written, on the art desk's ART-WANTED-64 cut into hellhound_p1
  // (tools/hellhound-sheet.py: idle, walk, bite, breath, flinch, fall, prone, getup in all eight facings), its drawn smoke and outer fire off (his "should be done with
  // the engine like we're doing other things"): its smoke on the air js/looks.js LK.exhale 'smoke', its Fire Breath's cone M.breathe's bloom. ON NO TABLE: where it is met
  // is his word. On the Pocket DM's ETC shelf (a fiend). Benched: mode=hellhound1115; ?show=hellhound
  hellhound: {
    name: 'Hell Hound', type: 'fiend', sheet: 'hellhound_p1', cr: '3', ac: 15, armor: 'natural armor', hp: 45, speed: 50, size: 1, reach: 5, darkvision: 60,
    abil: { str: 17, dex: 12, con: 14, int: 6, wis: 13, cha: 6 }, init: 1, perception: 15,
    saves: { str: 3, dex: 1, con: 2, int: -2, wis: 1, cha: -2 },
    attacks: { bite: { name: 'Bite', atk: 5, dice: '1d8', mod: 3, type: 'piercing', extra: '2d6', extraType: 'fire', reach: 5 } },
    breath: { name: 'Fire Breath', shape: 'cone', ft: 15, ab: 'dex', dc: 12, dice: '6d6', type: 'fire', recharge: 5 }, // (SRD 5.1 Fire Breath, Recharge 5-6: a 15-ft cone, DC 12 DEX, 6d6 fire, half on a save -- js/traits.js M.breathe, its sheet's breath row)
    multi: 1, packTactics: true, keenSenses: true, immune: ['fire'],
    exhale: 'smoke', // (a thread of dark smoke off its jaws, the engine's: js/looks.js LK.exhale -- the art desk's drawn smoke stripped, RULED 11-15)
    src: 'SRD 5.1 Hell Hound (CR 3, 700 XP; Medium fiend, lawful evil): AC 15 (natural armor), 45 HP (7d8 + 14), speed 50; STR 17 DEX 12 CON 14 INT 6 WIS 13 CHA 6; Perception +5, darkvision 60, passive Perception 15; immune to fire; understands Infernal; Keen Hearing and Smell (advantage on Perception by hearing or smell: the KEEN table), Pack Tactics; Bite +5, 1d8 + 3 piercing plus 2d6 fire; Fire Breath (Recharge 5-6), a 15-ft cone, DC 12 DEX, 6d6 fire, half on a save'
  },
  // the manticore (10-22, the monster cutter seat's third run, on Griz's "close the desk but have the cutter run us out of usage for the
  // week. See y'all tueday"): the SRD 5.1 Manticore from the mechanics the grid has; its sheet tools/manticore-sheet.py (the art desk's ART-12
  // SE and NE, ART-55 S, E and N). Its bite plays `attack`, its claws `claw`, its tail spikes `tailspike` (battle.js: a row named for the blow).
  manticore: {
    name: 'Manticore', type: 'monstrosity', sheet: 'manticore_p1', cr: '3', ac: 14, hp: 68, speed: 30, fly: 50, size: 2, reach: 5, darkvision: 60,
    abil: { str: 17, dex: 16, con: 17, int: 7, wis: 12, cha: 8 }, init: 3, perception: 11,
    saves: { str: 3, dex: 3, con: 3, int: -2, wis: 1, cha: -1 },
    attacks: {
      bite: { name: 'Bite', atk: 5, dice: '1d8', mod: 3, type: 'piercing', reach: 5 },
      claw: { name: 'Claw', atk: 5, dice: '1d6', mod: 3, type: 'slashing', reach: 5 },
      tailspike: { name: 'Tail Spike', atk: 5, dice: '1d8', mod: 3, type: 'piercing', range: [100, 200], ranged: true, count: 24 } // (Tail Spike Regrowth: twenty-four, regrown on a long rest -- battle.js spendThrow)
    },
    multi: ['bite', 'claw', 'claw'], rangedMulti: ['tailspike', 'tailspike', 'tailspike'], // (Multiattack: its bite and two claws, or three tail spikes -- the volley with no one in its reach, js/ai.js volley)
    src: 'SRD 5.1 Manticore (CR 3, Large; AC 14, 68 HP, speed 30, fly 50 -- wings in every fight, js/flight-ai.js; darkvision 60): Multiattack, its Bite +5 1d8+3 piercing and two Claws +5 1d6+3 slashing, or three Tail Spikes +5 100/200 ft 1d8+3 piercing (the volley, rangedMulti); Tail Spike Regrowth, its twenty-four spikes spent in the fight (count). Its Fly row is drawn and not cut: no rule plays a fly row in a fight (it flies on its idle and walk)'
  },
  // the rust monster (10-22, the monster cutter seat's third run, on Griz's "close the desk but have the cutter run us out of usage for the
  // week. See y'all tueday"): the SRD 5.1 Rust Monster from the mechanics the grid has; its sheet tools/rustmonster-sheet.py (the art desk's
  // ART-16 SE and NE, ART-57 S, E and N). Since 10-28 by the block (js/monsterrules.js, the grid's rules seat on Griz's "Start the seat", after his "is that what
  // the SRD has?"): Antennae its own action, Rust Metal a trait, Iron Scent -- the stand-in retired (its bite rusted armour, the gray ooze's `corrosive` way).
  rustmonster: {
    name: 'Rust Monster', type: 'monstrosity', sheet: 'rustmonster_p1', cr: '1/2', ac: 14, hp: 27, speed: 40, size: 1, reach: 5, darkvision: 60,
    abil: { str: 13, dex: 12, con: 13, int: 2, wis: 13, cha: 6 }, init: 1, perception: 11,
    saves: { str: 1, dex: 1, con: 1, int: -4, wis: 1, cha: -2 },
    attacks: { bite: { name: 'Bite', atk: 3, dice: '1d8', mod: 1, type: 'piercing', reach: 5 } },
    multi: 1,
    rustMetal: true, // (Rust Metal: a nonmagical metal weapon that hits it, a cumulative -1 to its damage after dealing it -- for the fight, RULED 10-28 -- destroyed at -5; nonmagical metal ammunition that hits it destroyed -- js/monsterrules.js)
    antennae: { dc: 11, reach: 5 }, // (Antennae, an action: a nonmagical ferrous metal object it can see within 5 ft, worn or carried -- DC 11 DEX to avoid; metal armour or a shield -1 to the AC it offers, for the fight, destroyed at AC 10 / +0; a held metal weapon rusts as Rust Metal)
    ironScent: 30, // (Iron Scent: it pinpoints ferrous metal within 30 ft -- a hidden or invisible one carrying it is known to its AI, js/ai.js heroes; it does not see them)
    src: 'SRD 5.1 Rust Monster (CR 1/2, Medium; AC 14, 27 HP, speed 40; darkvision 60): its Bite +3, 1d8+1 piercing; by the block since 10-28 (js/monsterrules.js): Antennae, an action (a nonmagical ferrous metal object it can see within 5 ft, DC 11 DEX to avoid; metal armour or a metal shield -1 to the AC it offers, cumulative, armour at AC 10 or a shield at +0 destroyed; a held metal weapon rusts as Rust Metal) -- its AI reaches for the weapon of the one that last hit it, else the nearest one\'s weapon, armour, then shield (RULED 10-28, Griz: "Weapon first"), and bites only where no metal is near; Rust Metal (a nonmagical metal weapon that hits it -1 to damage after dealing it, cumulative, destroyed at -5; metal ammunition destroyed); Iron Scent (ferrous metal within 30 ft pinpointed: its AI knows a hidden or invisible metal-bearer is there). The SRD\'s "permanent" is the fight\'s here (RULED 10-28, Griz: "yeah, we\'re leaving out wear, but should probably also let rust destroy stuff during the fight the way we did the ooze?"): the -1s hold for the rest of the fight, and a thing rusted through is gone for good, as the gray ooze\'s eaten-through is -- off the house sheet, and off a Pocket DM seat (his "negative. It\'s not \'then\' is \'else\'"). Not the SRD, not on the grid: Gobble -- the art desk\'s drawn row, left uncut. Its Antennae row plays as the antennae reach (cut 10-28, f903094)'
  },
  // THE KNELLBACK (11-10, the cutter of 11-10, on the lanes desk's queue -- Griz: "should be an .md in Fresh with proposed knellback statblocks and such", and "credit the
  // knellback as a ChatGPT invention"): OURS, NOT THE SRD'S -- a ChatGPT invention, the art desk's ART-21 draft (deep16/_src/knellback/ART-21-1110/KNELLBACK.md), built as
  // written and not yet playtested; invented.json #knellback. A squat cave beast with a bronze bell for a shell; they nest near abandoned mine warning bells. Its sheet
  // tools/knellback-sheet.py (ART-21, five views); Ram's rider the boar's charge rule (js/traits.js: `charge` ft 15, no more dice, a Large or smaller target); Ring its
  // own action (js/monsterrules.js MR.ring, `knell`). On the Pocket DM's monstrosity shelf at CR 1. Benched: mode=knellback1110; ?show=knellback
  knellback: {
    name: 'Knellback', type: 'monstrosity', sheet: 'knellback_p1', cr: '1', ac: 16, armor: 'natural armor', hp: 45, speed: 25, size: 1, reach: 5, darkvision: 60,
    abil: { str: 16, dex: 8, con: 16, int: 2, wis: 12, cha: 5 }, init: -1, perception: 11,
    saves: { str: 3, dex: -1, con: 3, int: -4, wis: 1, cha: -3 },
    attacks: { ram: { name: 'Ram', atk: 5, dice: '2d8', mod: 3, type: 'bludgeoning', reach: 5 } },
    multi: 1,
    charge: { ft: 15, dc: 13, maxSize: 2 }, // (Ram: "If the knellback moved at least 15 feet straight toward the target immediately before the hit, a Large or smaller target must succeed on a DC 13 Strength saving throw or be knocked prone" -- the walk this turn read as the boar's is)
    knell: { name: 'Ring', r: 10, dc: 13, recharge: 5 }, // (Ring, recharge 5-6: each other creature within 10 ft that can hear it, DC 13 CON or deafened and no reactions till the end of its next turn)
    src: 'a ChatGPT invention, the art desk\'s ART-21 draft (KNELLBACK.md, 11-10) -- ours, not the SRD 5.1\'s; not yet playtested. Medium monstrosity, AC 16 (natural armor), 45 HP (6d8+18), speed 25, darkvision 60, passive Perception 11, CR 1 (200 XP); STR 16 DEX 8 CON 16 INT 2 WIS 12 CHA 5; Ram +5, 2d8+3 bludgeoning -- after 15 ft straight at the target, a Large or smaller one DC 13 STR or prone; Ring (recharge 5-6): each other creature within 10 ft that can hear it, DC 13 CON or deafened and no reactions till the end of its next turn -- SENSES (ours, 11-10): Stealth none, its DEX check (-1), because a bronze bell on its back and DEX 8: nothing about it is quiet; passive Perception 11, because its designer block as written: 10 + WIS +1'
  },
  // THE OWLBEAR (11-11, the owlbear cutter, on the desk's relay of Griz's "have an opus seat start on the owlbear in fresh please"; asked in art-wanted section 46,
  // ART-133, for the Coldridge route's random encounters -- his "add owlbear"): the SRD 5.1 Owlbear as written, on the art desk's ART-133 cut into owlbear_p1
  // (tools/owlbear-sheet.py: idle, walk, beak, claws, flinch, fall, prone in all eight facings). Its Beak and Claws play their own rows (js/battle.js: the row named
  // for the attack). Keen Sight and Smell: the KEEN table below
  owlbear: {
    name: 'Owlbear', type: 'monstrosity', sheet: 'owlbear_p1', cr: '3', ac: 13, armor: 'natural armor', hp: 59, speed: 40, size: 2, reach: 5, darkvision: 60,
    abil: { str: 20, dex: 12, con: 17, int: 3, wis: 12, cha: 7 }, init: 1, perception: 13,
    saves: { str: 5, dex: 1, con: 3, int: -4, wis: 1, cha: -2 },
    attacks: {
      beak: { name: 'Beak', atk: 7, dice: '1d10', mod: 5, type: 'piercing', reach: 5 },
      claws: { name: 'Claws', atk: 7, dice: '2d8', mod: 5, type: 'slashing', reach: 5 }
    },
    multi: ['beak', 'claws'],
    src: 'SRD 5.1 Owlbear (CR 3, 700 XP; Large monstrosity, unaligned): AC 13 (natural armor), 59 HP (7d10 + 21), speed 40; STR 20 DEX 12 CON 17 INT 3 WIS 12 CHA 7; Perception +3, darkvision 60, passive Perception 13; Keen Sight and Smell (advantage on Perception by sight or smell: js/rules.js RU.keen, the KEEN table); Multiattack, one Beak (+7, 1d10 + 5 piercing) and one Claws (+7, 2d8 + 5 slashing). No Stealth in its block'
  },
  // THE WEREWOLF (11-11, the owlbear cutter, on the desk's relay of Griz's "Cut the werewolf"; asked in art-wanted section 43, ART-130, for the Coldridge route's
  // random encounters, the pack by night): the SRD 5.1 Werewolf as written, in its hybrid form -- the art desk's ART-130 cut into werewolf_p1 (tools/werewolf-sheet.py:
  // idle, walk, bite, claws, flinch, the fall that ends as the priest, prone, in all eight facings; the two shifts cut and held). Immune to plain steel (js/battle.js,
  // `immune: ['mundane']`: silvered weapons are not in the game yet); its Bite's curse rolled and carded, not kept (js/battle.js atk.curse). Keen Hearing and Smell:
  // the KEEN table below
  werewolf: {
    name: 'Werewolf', type: 'humanoid', sheet: 'werewolf_p1', cr: '3', ac: 12, armor: 'natural armor', hp: 58, speed: 30, size: 1, reach: 5,
    abil: { str: 15, dex: 13, con: 14, int: 10, wis: 11, cha: 10 }, init: 1, perception: 14, stealth: 3,
    saves: { str: 2, dex: 1, con: 2, int: 0, wis: 0, cha: 0 },
    attacks: {
      bite: { name: 'Bite', atk: 4, dice: '1d8', mod: 2, type: 'piercing', reach: 5, curse: { dc: 12, name: 'werewolf lycanthropy' } },
      claws: { name: 'Claws', atk: 4, dice: '2d4', mod: 2, type: 'slashing', reach: 5 }
    },
    multi: ['bite', 'claws'], immune: ['mundane'], shapechanger: true, form: 'hybrid',
    src: 'SRD 5.1 Werewolf (CR 3, 700 XP; Medium humanoid (human, shapechanger), chaotic evil), in its hybrid form: AC 12 (natural armor; 11 as the man), 58 HP (9d8 + 18), speed 30 (40 as the wolf); STR 15 DEX 13 CON 14 INT 10 WIS 11 CHA 10; Perception +4, Stealth +3, passive Perception 14; immune to bludgeoning, piercing and slashing from nonmagical attacks not made with silvered weapons (the game has no silvered weapons yet: every plain weapon is turned); Shapechanger (not played yet: the hybrid fights, the man and the wolf are looks; it dies as the priest, its true form); Keen Hearing and Smell; Multiattack (hybrid) one Bite (+4, 1d8 + 2 piercing; a humanoid DC 12 CON or cursed with werewolf lycanthropy) and one Claws (+4, 2d4 + 2 slashing). The realm: Rhollor feeds off the prayers to the Empty Seat and gives the Black Mountain clerics the werewolf\'s shift (TarlynsPit/wiki/the-doors.md, The Empty Chair) -- no cleric spells: the SRD block only'
  },
  // THE SHAMBLING MOUND (11-14, the hyena-stirge seat, on the lanes desk's relay of Griz's "Have it start the new art shambling mound (better prompt imo)"):
  // the SRD 5.1 Shambling Mound (srd/monsters/s.md), the art desk's SHAMBLING-MOUND-GLOWSEEP-SOURCES cut native into shamblingmound_p1 (tools/shamblingmound-
  // sheet.py: one view, mirrored). Engulf on the gelatinous cube's rule: a Slam that hits grips a Medium or smaller one (escape DC 14), and Engulf hits the
  // one it holds. Lightning Absorption: lightning heals it, js/traits.js TR.absorbs (the `charged` row plays). ON THE GLOWSEEP'S TABLE since 11-14 (content/encounters.json glowseep: one alone, the wisp's weight, by night only -- Griz: "night-only for the mound"; "shambling mound needs added to
  // glowseep encounter table"; the weight and the count the desk's)
  shamblingmound: {
    name: 'Shambling Mound', type: 'plant', sheet: 'shamblingmound_p1', cr: '5', ac: 15, armor: 'natural armor', hp: 136, speed: 20, size: 2, reach: 5, blindsight: 60, blind: true,
    abil: { str: 18, dex: 8, con: 16, int: 5, wis: 10, cha: 5 }, init: -1, perception: 10, stealth: 2,
    saves: { str: 4, dex: -1, con: 3, int: -3, wis: 0, cha: -3 },
    attacks: {
      slam: { name: 'Slam', atk: 7, dice: '2d8', mod: 4, type: 'bludgeoning', reach: 5, engulfPair: true }
    },
    // ENGULF BY THE SRD (11-25, the seat engulf-1125, the grid's rules lane 11-22 item 2; Griz: "sounds like both are enemy and player sharing a square conditions as well"):
    // js/engulf.js -- both Slams hitting one Medium or smaller target: grappled (escape DC 14) and ENGULFED, inside its space, moving with it
    engulf: { kind: 'mound', size: 'M', max: 1, escape: 14, blind: true, start: { ab: 'con', dc: 14, dice: '2d8', mod: 4, type: 'bludgeoning' } },
    multi: ['slam', 'slam'], resist: ['cold', 'fire'], absorb: ['lightning'], condImmune: ['blinded', 'deafened', 'exhaustion'],
    src: 'SRD 5.1 Shambling Mound (CR 5, 1,800 XP; Large plant, unaligned): AC 15 (natural armor), 136 HP (16d10 + 48), speed 20 (swim 20: no swimming on the grid yet); STR 18 DEX 8 CON 16 INT 5 WIS 10 CHA 5; Stealth +2; resists cold and fire; Lightning Absorption (lightning heals it the damage dealt: js/traits.js TR.absorbs, read in js/battle.js hurt -- in place of its immunity); immune to blinded, deafened, exhaustion; blindsight 60 ft (blind beyond); Multiattack two Slams +7 2d8 + 4 bludgeoning -- both hitting a Medium or smaller target, it is grappled (escape DC 14) and the mound uses its Engulf on it: blinded, restrained and unable to breathe, a DC 14 CON save at the start of each of the mound\'s turns or 2d8 + 4 bludgeoning, moving with the mound, one at a time (js/engulf.js, 11-25; till then the seat\'s stand-ins of 11-14: one Slam gripped, Engulf a third blow with no save). A second target both Slams hit while one is engulfed is grappled only (the seat\'s reading). Met nowhere yet: its place in the Glowseep is Griz\'s word'
  },
  // THE WEREWOLF AS THE PRIEST (11-14, the hyena-stirge seat, on the lanes desk's relay of Griz's "Lean: do both together" -- his 11-11 ruling 3, "leans are solid":
  // a story fight opens with the priest, who shifts to the hybrid as his first action; the road's random fights stay `werewolf`, the hybrid). The SRD 5.1 Werewolf
  // in its humanoid form: AC 11, the Spear twice (Multiattack, humanoid form). No man rows were drawn: he stands on werewolf_p1's `shift` frame 1 (js/ui.js).
  // His first turn he can act is the Shapechanger action (js/traits.js THE SHIFT): the `shift` row plays, and he is the `werewolf` block's hybrid from then on --
  // AC 12, the Bite and Claws. His hit points carry over (the SRD: "Its statistics, other than its AC, are the same in each form").
  werewolfpriest: {
    name: 'Werewolf', type: 'humanoid', sheet: 'werewolf_p1', cr: '3', ac: 11, hp: 58, speed: 30, size: 1, reach: 5,
    abil: { str: 15, dex: 13, con: 14, int: 10, wis: 11, cha: 10 }, init: 1, perception: 14, stealth: 3,
    saves: { str: 2, dex: 1, con: 2, int: 0, wis: 0, cha: 0 },
    attacks: { spear: { name: 'Spear', atk: 4, dice: '1d6', mod: 2, type: 'piercing', reach: 5 } },
    multi: 2, immune: ['mundane'], shapechanger: true, form: 'man', shift: { to: 'werewolf', row: 'shift' },
    src: 'SRD 5.1 Werewolf (CR 3) in its humanoid form: AC 11, the Spear (+4, 1d6 + 2 piercing; 1d8 + 2 two-handed, not used) twice; Shapechanger: as an action it becomes the hybrid (the werewolf block: AC 12, Bite and Claws); immune to nonmagical, unsilvered weapons in every form'
  },
  // THE GRIFFON (11-12, cutter-pyro, on the lanes desk's relay of Griz's "pyro first pieces (and a griffon) are in fresh"; asked in art-wanted section 44, ART-131,
  // for the Coldridge route's random encounters, the flier off the crags by day): the SRD 5.1 Griffon as written, on the art desk's ART-131 cut into griffon_p1
  // (tools/griffon-sheet.py: idle, walk, fly, beak, claws (the Talons page), flinch, fall, prone in all eight facings). Its fly 80 the grid's wings, as the
  // manticore's and the harpy's (js/flight-ai.js; aloft it plays its fly row, js/ui.js UI.aloftRow); its Beak and Claws their own rows. Keen Sight: the KEEN table below
  griffon: {
    name: 'Griffon', type: 'monstrosity', sheet: 'griffon_p1', cr: '2', ac: 12, hp: 59, speed: 30, fly: 80, size: 2, reach: 5, darkvision: 60,
    abil: { str: 18, dex: 15, con: 16, int: 2, wis: 13, cha: 8 }, init: 2, perception: 15,
    saves: { str: 4, dex: 2, con: 3, int: -4, wis: 1, cha: -1 },
    attacks: {
      beak: { name: 'Beak', atk: 6, dice: '1d8', mod: 4, type: 'piercing', reach: 5 },
      claws: { name: 'Claws', atk: 6, dice: '2d6', mod: 4, type: 'slashing', reach: 5 }
    },
    multi: ['beak', 'claws'],
    src: 'SRD 5.1 Griffon (CR 2, 450 XP; Large monstrosity, unaligned): AC 12, 59 HP (7d10 + 21), speed 30, fly 80 (wings in every fight, js/flight-ai.js); STR 18 DEX 15 CON 16 INT 2 WIS 13 CHA 8; Perception +5, darkvision 60, passive Perception 15; Keen Sight (advantage on Perception by sight: js/rules.js RU.keen, the KEEN table); Multiattack, one Beak (+6, 1d8 + 4 piercing) and one Claws (+6, 2d6 + 4 slashing). No Stealth in its block'
  },
  // THE YOUNG FROST GIANT (11-15, the cutter-fresh-1115 seat, on the lanes desk's queue -- Griz: "Please start cutting Fresh one at a time"; asked in art-wanted section 42,
  // ART-129, for the Coldridge route's random encounters at the road's top -- his "frost giant can be young rebellious adventurer type, still pretty rare"): the SRD 5.1
  // Frost Giant as written, on the art desk's ART-129 cut into frostgiant_p1 (tools/frostgiant-sheet.py: idle, walk, attack, throw, flinch, fall, prone, getup in all
  // eight facings, sized by the stone giant's standing). The Greataxe plays `attack`, the Rock its `throw` row (fx 'rock', the stone giant's lump in a lob; a rock the
  // stone giant may catch). content/encounters.json coldridge holds it in a `top` group (77c2d9d3). Benched: mode=frostgiant1115; ?show=frostgiant
  frostgiant: {
    name: 'Frost Giant', type: 'giant', sheet: 'frostgiant_p1', cr: '8', ac: 15, armor: 'patchwork armor', hp: 138, speed: 40, size: 3, reach: 10,
    abil: { str: 23, dex: 9, con: 21, int: 9, wis: 10, cha: 12 }, init: -1, perception: 13, athletics: 9,
    saves: { str: 6, dex: -1, con: 8, int: -1, wis: 3, cha: 4 },
    attacks: {
      greataxe: { name: 'Greataxe', atk: 9, dice: '3d12', mod: 6, type: 'slashing', reach: 10 },
      rock: { name: 'Rock', atk: 9, dice: '4d10', mod: 6, type: 'bludgeoning', range: [60, 240], ranged: true, fx: 'rock', hurled: true, row: 'throw', fxSize: 34, fxRamp: 'silver' } // (thrown when no one is in his reach, the stone giant's way -- js/ai.js volley)
    },
    multi: ['greataxe', 'greataxe'], immune: ['cold'],
    exhale: 'frost', // (his breath fogs white in the cold, the engine's: js/looks.js LK.exhale -- the art desk's drawn fog stripped from his Idle, on Griz's "1-3 leans")
    src: 'SRD 5.1 Frost Giant (CR 8, 3,900 XP; Huge giant, neutral evil): AC 15 (patchwork armor), 138 HP (12d12 + 60), speed 40; STR 23 DEX 9 CON 21 INT 9 WIS 10 CHA 12; saves Con +8, Wis +3, Cha +4; Athletics +9, Perception +3, passive Perception 13; immune to cold; Giant; Multiattack, two Greataxe attacks (+9, reach 10, 3d12 + 6 slashing); Rock (+9, range 60/240, 4d10 + 6 bludgeoning), thrown when no one is in his reach. Drawn young and out on his own (art-wanted 42, his word)'
  },
  // THE WYVERN (11-15, the cutter-fresh-1115 seat, on the lanes desk's queue -- Griz: "Please start cutting Fresh one at a time"; asked in art-wanted section 45, ART-132,
  // for the Coldridge route's random encounters in the dragon's place -- his "Dragon is off the table for the way dragons are special here, swap in wyvern and add owl bear"):
  // the SRD 5.1 Wyvern as written, on the art desk's ART-132 cut into wyvern_p1 (tools/wyvern-sheet.py: idle, walk, fly, attack, sting, rake, flinch, fall, prone,
  // getup in all eight facings). Its fly 80 the grid's wings (js/flight-ai.js; aloft it plays its fly row, js/ui.js UI.aloftRow). The Bite plays `attack`, the
  // Stinger its `sting` row; the Claws, its `rake`, only aloft: `aloftMulti` (js/ai.js, the SRD's "While flying, it can use its claws in place of one other attack").
  // content/encounters.json coldridge draws it (the Coldridge table, 77c2d9d3). Benched: mode=wyvern1115; ?show=wyvern
  wyvern: {
    name: 'Wyvern', type: 'dragon', sheet: 'wyvern_p1', cr: '6', ac: 13, armor: 'natural armor', hp: 110, speed: 20, fly: 80, size: 2, reach: 10, darkvision: 60,
    abil: { str: 19, dex: 10, con: 16, int: 5, wis: 12, cha: 6 }, init: 0, perception: 14,
    saves: { str: 4, dex: 0, con: 3, int: -3, wis: 1, cha: -2 },
    attacks: {
      bite: { name: 'Bite', atk: 7, dice: '2d6', mod: 4, type: 'piercing', reach: 10 },
      stinger: { name: 'Stinger', atk: 7, dice: '2d6', mod: 4, type: 'piercing', reach: 10, row: 'sting', save: { ab: 'con', dc: 15, dice: '7d6', type: 'poison', half: true } },
      claws: { name: 'Claws', atk: 7, dice: '2d8', mod: 4, type: 'slashing', reach: 5, row: 'rake' }
    },
    multi: ['bite', 'stinger'], aloftMulti: ['claws', 'stinger'], // (Multiattack: its Bite and its Stinger; aloft, with one in the Claws' reach, the Claws in the Bite's place -- js/ai.js)
    src: 'SRD 5.1 Wyvern (CR 6, 2,300 XP; Large dragon, unaligned): AC 13 (natural armor), 110 HP (13d10 + 39), speed 20, fly 80 (wings in every fight, js/flight-ai.js); STR 19 DEX 10 CON 16 INT 5 WIS 12 CHA 6; Perception +4, darkvision 60, passive Perception 14; no languages; Multiattack, one Bite (+7, reach 10, 2d6 + 4 piercing) and one Stinger (+7, reach 10, 2d6 + 4 piercing, then DC 15 CON: 7d6 poison, half on a save); while flying, its Claws (+7, reach 5, 2d8 + 4 slashing) in place of one other attack -- here, aloft with one in the Claws\' reach, the Claws and the Stinger (js/ai.js aloftMulti)'
  },
  // the basilisk (10-22, the monster cutter seat's third run, on Griz's "close the desk but have the cutter run us out of usage for the
  // week. See y'all tueday"): the SRD 5.1 Basilisk from the mechanics the grid has -- its Petrifying Gaze the grid's gaze rule (js/traits.js,
  // the rules before the bestiary's eleven, 10-08; the testing room's &gaze carried its numbers); its sheet tools/basilisk-sheet.py (ART-17).
  basilisk: {
    name: 'Basilisk', type: 'monstrosity', sheet: 'basilisk_p1', cr: '3', ac: 15, hp: 52, speed: 20, size: 1, reach: 5, darkvision: 60,
    abil: { str: 16, dex: 8, con: 15, int: 2, wis: 8, cha: 7 }, init: -1, perception: 9,
    saves: { str: 3, dex: -1, con: 2, int: -4, wis: -1, cha: -2 },
    attacks: { bite: { name: 'Bite', atk: 5, dice: '2d6', mod: 3, type: 'piercing', extra: '2d6', extraType: 'poison', reach: 5 } },
    gaze: { range: 30, dc: 12, ab: 'con', stone: true, mirror: true, title: 'THE BASILISK GAZE' }, // (Petrifying Gaze, SRD 5.1: 30 ft, DC 12 CON, the stone begun and restrained, the save again at its next turn's end; averting the eyes; its reflection in bright light turns it on itself -- js/traits.js gaze, M.stoneBegin, the mirror)
    multi: 1,
    src: 'SRD 5.1 Basilisk (CR 3, Medium; AC 15, 52 HP, speed 20; darkvision 60): its Bite +5, 2d6+3 piercing plus 2d6 poison; Petrifying Gaze on the grid gaze rule (30 ft, DC 12 CON: restrained as the stone begins, petrified on the second failure, Greater Restoration ends it; a hero may avert its eyes; its reflection in bright light, the steel mirror, turns the gaze on itself) -- its sheet plays its Gaze row as the gaze falls'
  },
  // the gargoyle (10-22, the monster cutter seat's third run, on Griz's "close the desk but have the cutter run us out of usage for the
  // week. See y'all tueday"): the SRD 5.1 Gargoyle from the mechanics the grid has -- its False Appearance the roper's (a `still` row till its
  // first turn or a wound, then its `reveal`: js/ui.js, js/ai.js), its resistance the earth elemental's `mundane`; its sheet tools/gargoyle-sheet.py (ART-18).
  gargoyle: {
    name: 'Gargoyle', type: 'elemental', sheet: 'gargoyle_p1', cr: '2', ac: 15, hp: 52, speed: 30, fly: 60, size: 1, reach: 5, darkvision: 60,
    abil: { str: 15, dex: 11, con: 16, int: 6, wis: 11, cha: 7 }, init: 0, perception: 10,
    saves: { str: 2, dex: 0, con: 3, int: -2, wis: 0, cha: -2 },
    attacks: {
      bite: { name: 'Bite', atk: 4, dice: '1d6', mod: 2, type: 'piercing', reach: 5 },
      claws: { name: 'Claws', atk: 4, dice: '1d6', mod: 2, type: 'slashing', reach: 5, row: 'claw' } // (its Claws row on the sheet: `claw`, played once -- js/ui.js)
    },
    multi: ['bite', 'claws'], resist: ['mundane'], immune: ['poison'], condImmune: ['exhaustion', 'petrified', 'poisoned'],
    src: 'SRD 5.1 Gargoyle (CR 2, Medium elemental; AC 15, 52 HP, speed 30, fly 60 -- wings in every fight, js/flight-ai.js; darkvision 60): Multiattack, its Bite +4 1d6+2 piercing and Claws +4 1d6+2 slashing; resistant to nonmagical bludgeoning, piercing and slashing (mundane, the earth elemental way; adamantine not on the grid); immune to poison, exhaustion, petrified and poisoned; False Appearance as the roper (its Statue row stands till its first turn or a wound, then it Wakes). Its Fly row is drawn and not cut: no rule plays a fly row in a fight'
  },
  // the aboleth (10-22, the monster cutter seat's third run, on Griz's "close the desk but have the cutter run us out of usage for the
  // week. See y'all tueday"): the SRD 5.1 Aboleth from the mechanics the grid has -- bound to the water as the otyugh, its legendary actions
  // the rule built for it (js/traits.js, 10-08); its sheet tools/aboleth-sheet.py (ART-19). Its tentacles play `tentacles`, its tail `tail`.
  aboleth: {
    name: 'Aboleth', type: 'aberration', sheet: 'aboleth_p1', cr: '10', ac: 17, hp: 135, speed: 40, size: 2, reach: 10, darkvision: 120,
    abil: { str: 21, dex: 9, con: 15, int: 18, wis: 15, cha: 18 }, init: -1, perception: 20,
    saves: { str: 5, dex: -1, con: 6, int: 8, wis: 6, cha: 4 },
    attacks: {
      tentacle: { name: 'Tentacle', atk: 9, dice: '2d6', mod: 5, type: 'bludgeoning', reach: 10, row: 'tentacles' },
      tail: { name: 'Tail', atk: 9, dice: '3d6', mod: 5, type: 'bludgeoning', reach: 10 }
    },
    multi: ['tentacle', 'tentacle', 'tentacle'], bound: '~', swims: true, // (Multiattack, three tentacles; swim 40 in the water it keeps to, the otyugh's way -- its 10 ft on land not on the grid)
    legendary: { n: 3, acts: [{ name: 'Detect', cost: 1, detect: true }, { name: 'Tail Swipe', cost: 1, atk: 'tail' }, { name: 'Psychic Drain', cost: 2, drain: { dice: '3d6', type: 'psychic' } }] }, // (SRD 5.1 legendary actions -- Psychic Drain on one it has charmed: its Enslave's, since 10-28)
    enslave: { dc: 14, range: 30, uses: 3 }, // (Enslave (3/Day): one creature it can see within 30 ft, DC 14 WIS or charmed under its control, no reactions, till the aboleth dies or leaves the plane; a save each time the charmed one takes damage -- js/monsterrules.js, Dominate Person's machinery, 10-28)
    src: 'SRD 5.1 Aboleth (CR 10, Large; AC 17, 135 HP, speed 10, swim 40; darkvision 120): Multiattack, three Tentacles +9 reach 10, 2d6+5 bludgeoning; Tail +9 reach 10, 3d6+5; legendary actions (three): Detect, Tail Swipe, Psychic Drain (2, on one it has charmed). Bound to the water (swim 40; on land 10 ft, not on the grid). Enslave (3/day) since 10-28 (js/monsterrules.js): one it sees within 30 ft, DC 14 WIS or charmed under its control -- it fights for the aboleth by its own class\'s tactics, a hero too, knowing its old party (a blow at one concentrating or at the healer worth more to it: "and knowing party comp enough to hit them where it hurts the most"), and takes no reactions -- till the aboleth dies or is banished; it saves again each time it takes damage; its Psychic Drain drains that one (3d6 psychic, the aboleth heals as much). Not on the grid, plain stand-ins: the tentacle disease (DC 14 CON) -- none; Mucous Cloud (underwater) and Probing Telepathy -- none; the telepathy over any distance and the mile-away save -- not a fight\'s. Its Enslave row is drawn and not cut yet (it casts on its idle)'
  },
  // the lamia (10-27, the monster cutter seat on Griz's "spin up a cutter for the leftovers in fresh, everything in the outbox has been sent";
  // asked 10-08 among "a creature a biome", the Blue's desert: deep16-srd-not-yet.md): the SRD 5.1 Lamia from the mechanics the grid has; its
  // sheet tools/lamia-sheet.py (ART-20). Its claws play `claw`, its dagger `attack`, its Intoxicating Touch `touch`, its two spells `cast`;
  // it stands disguised as a robed woman till its first turn or a wound (its `still` row, the gargoyle's way) and drops the disguise (`reveal`).
  lamia: {
    name: 'Lamia', type: 'monstrosity', sheet: 'lamia_p1', cr: '4', ac: 13, hp: 97, speed: 30, size: 2, reach: 5, darkvision: 60,
    abil: { str: 16, dex: 13, con: 15, int: 14, wis: 15, cha: 16 }, init: 1, perception: 12, stealth: 3,
    saves: { str: 3, dex: 1, con: 2, int: 2, wis: 2, cha: 3 },
    attacks: {
      claws: { name: 'Claws', atk: 5, dice: '2d10', mod: 3, type: 'slashing', reach: 5, row: 'claw' },
      dagger: { name: 'Dagger', atk: 5, dice: '1d4', mod: 3, type: 'piercing', reach: 5, or: 'touch' }, // (or: "one with its dagger or Intoxicating Touch" -- the touch at one not cursed yet, js/ai.js)
      touch: { name: 'Intoxicating Touch', atk: 5, spell: true, touch: true, noDamage: true, intoxicate: true, reach: 5, row: 'touch' } // (a melee spell attack -- `touch`, battle.js: a reach, not a cast pose -- cursed, disadvantage on WIS saves and every ability check -- js/battle.js, js/traits.js, js/rules.js)
    },
    multi: ['claws', 'dagger'],
    // (Innate Spellcasting, CHA, DC 13: Charm Person and Mirror Image 3/day each -- three 1st-level and three 2nd-level slots, the class AI's)
    caster: { lvl: 4, ab: 'cha', dc: 13, atk: 5, slots: [3, 3], known: ['charmperson', 'mirrorimage'] },
    src: 'SRD 5.1 Lamia (CR 4, Large; AC 13, 97 HP, speed 30; darkvision 60; Deception +7, Insight +4, Stealth +3): Multiattack, its Claws +5 2d10+3 slashing and its Dagger +5 1d4+3 piercing or Intoxicating Touch (+5 melee spell attack: cursed an hour -- the fight -- disadvantage on WIS saves and every ability check; Greater Restoration lifts it); Innate Spellcasting (CHA, DC 13): Charm Person and Mirror Image 3/day each, as slots the class AI spends (it may spend a 2nd-level one on a Charm Person). Disguise Self at will as its False Appearance: it stands as a robed woman till its first turn or a wound. Not on the grid, plain stand-ins: Major Image, Scrying, Suggestion and Geas -- none; Disguise Self\'s any humanoid form -- the one robed woman; seeing through it (Investigation) -- none'
  },
  // the green hag (11-15, the NPC cutter seat on Griz's "since people is done have it work the creature list backward"; asked 11-15, art-wanted
  // 64, the fey shelf's one): the SRD 5.1 Green Hag from the mechanics the grid has; her sheet tools/greenhag-sheet.py (the art desk's 70). She
  // stands as an old countrywoman till her first turn or a wound (her borrowed face on `still`/`stillwalk`, the lamia's way) and her unmask
  // plays (`reveal`); her claws play `claw`, her Vicious Mockery `cast`, her Invisible Passage `vanish`. IN NO FIGHT, ON NO TABLE: where she is
  // met is his word.
  greenhag: {
    name: 'Green Hag', type: 'fey', sheet: 'greenhag_p1', cr: '3', ac: 17, hp: 82, speed: 30, size: 1, reach: 5, darkvision: 60, invisibility: 'atwill',
    abil: { str: 18, dex: 12, con: 16, int: 13, wis: 14, cha: 14 }, init: 1, perception: 14, stealth: 3,
    saves: { str: 4, dex: 1, con: 3, int: 1, wis: 2, cha: 2 },
    attacks: { claws: { name: 'Claws', atk: 6, dice: '2d8', mod: 4, type: 'slashing', reach: 5, row: 'claw' } },
    multi: 1,
    // (Innate Spellcasting, CHA, DC 12: Vicious Mockery at will -- the class AI's cantrip; Dancing Lights and Minor Illusion not given)
    caster: { lvl: 3, ab: 'cha', dc: 12, atk: 4, slots: [], known: ['viciousmockery'] },
    src: 'SRD 5.1 Green Hag (CR 3, Medium fey; AC 17 natural armor, 82 HP, speed 30; darkvision 60; Arcana +3, Deception +4, Perception +4, Stealth +3): Claws +6 2d8+4 slashing; Innate Spellcasting (CHA, DC 12): Vicious Mockery at will (Dancing Lights and Minor Illusion not given); Illusory Appearance as an old countrywoman till her first turn or a wound (the lamia\'s robed woman\'s way; the SRD\'s bonus action to end it is her first turn); Invisible Passage at will, till she attacks or casts (the duergar\'s Invisibility, js/ai.js -- her concentration not tracked); Amphibious and Mimicry not given (no water and no voices on the grid)'
  },
  // the pegasus (11-15, the NPC cutter seat on Griz's "since people is done have it work the creature list backward"; asked 11-15, art-wanted
  // 64, the celestial shelf's one): the SRD 5.1 Pegasus; its sheet tools/pegasus-sheet.py (the art desk's 69). Its Hooves play `attack`, aloft
  // its `fly` (the grid's wings, as the griffon's). IN NO FIGHT, ON NO TABLE: where it is met is his word.
  pegasus: {
    name: 'Pegasus', type: 'celestial', sheet: 'pegasus_p1', cr: '2', ac: 12, hp: 59, speed: 60, fly: 90, size: 2, reach: 5,
    abil: { str: 18, dex: 15, con: 16, int: 10, wis: 15, cha: 13 }, init: 2, perception: 16,
    saves: { str: 4, dex: 4, con: 3, int: 0, wis: 4, cha: 3 },
    attacks: { hooves: { name: 'Hooves', atk: 6, dice: '2d6', mod: 4, type: 'bludgeoning', reach: 5 } },
    multi: 1,
    src: 'SRD 5.1 Pegasus (CR 2, Large celestial; AC 12, 59 HP, speed 60, fly 90; saves Dex +4, Wis +4, Cha +3; Perception +6): Hooves +6 2d6+4 bludgeoning. Its languages (understands Celestial, Common, Elvish and Sylvan, cannot speak) not given'
  },
  // the animated armor (11-15, the NPC cutter seat on Griz's "since people is done have it work the creature list backward"; asked 11-15,
  // art-wanted 64, the construct shelf's one): the SRD 5.1 Animated Armor; its sheet tools/animatedarmor-sheet.py (the art desk's 68). It stands
  // empty on its stand till its first turn (its `still`: False Appearance); its two Slams play `slam` and `slam2`. IN NO FIGHT, ON NO TABLE.
  animatedarmor: {
    name: 'Animated Armor', type: 'construct', sheet: 'animatedarmor_p1', cr: '1', ac: 18, armor: 'natural armor', hp: 33, speed: 25, size: 1, reach: 5, blindsight: 60, blind: true,
    abil: { str: 14, dex: 11, con: 13, int: 1, wis: 3, cha: 1 }, init: 0, perception: 6,
    saves: { str: 2, dex: 0, con: 1, int: -5, wis: -4, cha: -5 },
    attacks: { slam: { name: 'Slam', atk: 4, dice: '1d6', mod: 2, type: 'bludgeoning', reach: 5 } },
    multi: ['slam', 'slam'], immune: ['poison', 'psychic'], condImmune: ['blinded', 'charmed', 'deafened', 'exhaustion', 'frightened', 'paralyzed', 'petrified', 'poisoned'],
    src: 'SRD 5.1 Animated Armor (CR 1, Medium construct; AC 18 natural armor, 33 HP, speed 25; blindsight 60, blind beyond): Multiattack, two Slams +4 1d6+2 bludgeoning; immune to poison and psychic damage, and blinded, charmed, deafened, exhaustion, frightened, paralyzed, petrified, poisoned; False Appearance as a suit standing empty till its first turn (its still row). Antimagic Susceptibility not given (no antimagic field on the grid; Dispel Magic does not drop it yet)'
  },
  // THE RUG OF SMOTHERING (2026-11-26, the cutter seat cutter-1126-constructs, on Griz's word to the lanes desk: "there are 3 in Fresh, two for the Pocket DM stores"):
  // the SRD 5.1 Animated Objects' rug (srd/monsters/a.md), its sheet tools/rugofsmothering-sheet.py (the art desk's ART-171). A Pocket DM addition, unmet in the story till
  // it needs one (the 11-15 precedent): IN NO FIGHT, ON NO TABLE -- on the ABERRATIONS, OOZES, ETC. shelf (js/pocketdm.js, every type the four shelves do not name) at
  // CR 2. Its Smother, its air and its wrap: js/constructs.js; Damage Transfer the cloaker's `transfer` (battle.js hurt); False Appearance its `still` row till its first turn
  rugofsmothering: {
    name: 'Rug of Smothering', type: 'construct', sheet: 'rugofsmothering_p1', cr: '2', ac: 12, hp: 33, speed: 10, size: 2, reach: 5, blindsight: 60, blind: true,
    abil: { str: 17, dex: 14, con: 10, int: 1, wis: 3, cha: 1 }, init: 2, perception: 6,
    saves: { str: 3, dex: 2, con: 0, int: -5, wis: -4, cha: -5 },
    attacks: { smother: { name: 'Smother', atk: 5, dice: '2d6', mod: 3, type: 'bludgeoning', reach: 5, noDamage: true, smother: true, holdOnly: true, grapple: { dc: 13, max: 1, size: 'M' } } },
    multi: 1, transfer: true, immune: ['poison', 'psychic'], condImmune: ['blinded', 'charmed', 'deafened', 'frightened', 'paralyzed', 'petrified', 'poisoned'],
    src: 'SRD 5.1 Rug of Smothering (Animated Objects; CR 2, 450 XP, Large construct; AC 12, 33 HP (6d10), speed 10; STR 17 DEX 14 CON 10 INT 1 WIS 3 CHA 1; blindsight 60, blind beyond, passive Perception 6): Smother +5, reach 5, one Medium or smaller -- no damage on the hit; grappled (escape DC 13), restrained, blinded and at risk of suffocating till the grip ends, one at a time, and 2d6+3 bludgeoning at the start of each of the held one\'s turns (js/constructs.js; the air by SRD 5.1 Suffocating, ten rounds a minute); Damage Transfer while it holds one (it keeps half rounded down, the held one takes the rest -- the cloaker\'s reading, 11-03); False Appearance as a rug lying still till its first turn (its still row); immune to poison and psychic damage, and blinded, charmed, deafened, frightened, paralyzed, petrified, poisoned. Antimagic Susceptibility not given (no antimagic field on the grid; Dispel Magic does not drop it yet), as the animated armor\'s'
  },
  // THE SHIELD GUARDIAN (2026-11-26, the cutter seat cutter-1126-constructs, on the same word): the SRD 5.1 Shield Guardian (srd/monsters/s.md), its sheet
  // tools/shieldguardian-sheet.py (the art desk's ART-172). A Pocket DM addition, unmet in the story, IN NO FIGHT, ON NO TABLE -- on the ABERRATIONS, OOZES, ETC. shelf at CR 7.
  // Its Multiattack the two Fists (`fist`, then the numbered `fist2`, js/battle.js); `guardian`: Regeneration's 10 a turn (js/constructs.js). A BRUTE (RULED 11-26, Griz to
  // the lanes desk: "cutter can leave it a brute, the rest is grid seat stuff if all the animations are wired"): Bound, the Shield reaction and Spell Storing wait for a
  // grid seat, their rows already on its sheet (`bound`, `shield`, `storedcast`)
  shieldguardian: {
    name: 'Shield Guardian', type: 'construct', sheet: 'shieldguardian_p1', cr: '7', ac: 17, armor: 'natural armor', hp: 142, speed: 30, size: 2, reach: 5, blindsight: 10, darkvision: 60,
    abil: { str: 18, dex: 8, con: 18, int: 7, wis: 10, cha: 3 }, init: -1, perception: 10,
    saves: { str: 4, dex: -1, con: 4, int: -2, wis: 0, cha: -4 },
    attacks: { fist: { name: 'Fist', atk: 7, dice: '2d6', mod: 4, type: 'bludgeoning', reach: 5 } },
    multi: ['fist', 'fist'], immune: ['poison'], condImmune: ['charmed', 'exhaustion', 'frightened', 'paralyzed', 'poisoned'],
    guardian: { regen: 10 },
    src: 'SRD 5.1 Shield Guardian (CR 7, 2,900 XP, Large construct; AC 17 natural armor, 142 HP (15d10+60), speed 30; STR 18 DEX 8 CON 18 INT 7 WIS 10 CHA 3; blindsight 10, darkvision 60, passive Perception 10): Multiattack, two Fists +7 2d6+4 bludgeoning; immune to poison, and charmed, exhaustion, frightened, paralyzed, poisoned; Regeneration (10 at the start of its turn from 1 HP up, js/constructs.js). A brute on his word (11-26): so with no master; with one, its amulet -- Bound, the Shield reaction, Spell Storing, the amulet dropped where the master falls and taken up -- js/constructs.js (the grid seat, 12-02); nor its language (understands commands, cannot speak)'
  },
  // THE VAMPIRE (2026-12-09, the cutter seat cut-vampire-1209; art-wanted 121, one of the Spider Climb creatures asked 12-08 -- his "do the request for all of them, as well
  // as the requests for the ones not in the game", then "go ahead and cut the vampires"): the SRD 5.1 Vampire (srd/monsters/v.md) from the mechanics the grid has, its sheet
  // tools/vampire-sheet.py (the art desk's section 121: five views of fourteen rows, and the wall cling). A Pocket DM addition, unmet in the story, IN NO FIGHT, ON NO TABLE --
  // on the ABERRATIONS, OOZES, ETC. shelf (an undead) at CR 13. BUILT: AC 16, 144 HP, the saves and skills, darkvision 120; resistance to necrotic and to nonmagical blows
  // (`mundane`); Legendary Resistance (3/Day); Spider Climb (`spiderClimb`, climbing at its walking pace); Multiattack as the grapple and the drink (`multi`: its Grapple, which
  // seizes instead of striking, and its Bite on the one it holds -- needsHeld, the SRD's "grappled by the vampire"; its Unarmed Strike in place of either that has no one to take: `instead`, js/ai.js, 12-21); the legendary actions Unarmed Strike (1) and Bite (2).
  // NOT BUILT (the lane's list, deep16/ handoff-2026-10-05, the 12-09 section): Regeneration (the troll's reads fire and acid, the SRD's radiant and holy water; and a vampire at 0
  // does not knit but turns to mist), Shapechanger and the bat and mist forms (their rows are on the sheet: tobat bat tomist mist), Misty Escape, Charm, Children of the Night,
  // the Bite's hit point maximum cut and the vampire's gain of the same, the Bite on a willing, incapacitated or restrained (not grappled) creature, the legendary Move,
  // Vampire Weaknesses (Forbiddance, running water, the stake, Sunlight Hypersensitivity). Its `showSkip` rows are the ones nothing here plays (js/show.js).
  vampire: {
    name: 'Vampire', type: 'undead', sheet: 'vampire_p1', cr: '13', ac: 16, armor: 'natural armor', hp: 144, speed: 30, climbs: 30, size: 1, reach: 5, darkvision: 120,
    abil: { str: 18, dex: 18, con: 18, int: 17, wis: 15, cha: 18 }, init: 4, perception: 17, stealth: 9,
    saves: { str: 4, dex: 9, con: 4, int: 3, wis: 7, cha: 9 },
    attacks: {
      strike: { name: 'Unarmed Strike', atk: 9, dice: '1d8', mod: 4, type: 'bludgeoning', reach: 5, row: 'attack' },
      grab: { name: 'Grapple', atk: 9, dice: '1d1', mod: -1, type: 'bludgeoning', reach: 5, row: 'grab', holdOnly: true, instead: 'strike', grapple: { dc: 18, max: 1, size: 'L', only: true } }, // (the Unarmed Strike's grapple "instead of dealing damage": 1d1 - 1 = 0, as the roper's tendril; grappled and no more -- the chuul's `only`)
      bite: { name: 'Bite', atk: 9, dice: '1d6', mod: 4, type: 'piercing', extra: '3d6', extraType: 'necrotic', reach: 5, needsHeld: true, instead: 'strike' }
    },
    multi: ['grab', 'bite'], resist: ['necrotic', 'mundane'], spiderClimb: true, legendaryResist: 3,
    legendary: { n: 3, acts: [{ name: 'Unarmed Strike', cost: 1, atk: 'strike' }, { name: 'Bite', cost: 2, atk: 'bite' }] },
    showSkip: ['charm', 'call', 'tobat', 'bat', 'tomist', 'mist', 'burn', 'cling'],
    src: 'SRD 5.1 Vampire (CR 13, 10,000 XP; Medium undead (shapechanger), lawful evil): AC 16 (natural armor), 144 HP (17d8 + 68), speed 30; STR 18 DEX 18 CON 18 INT 17 WIS 15 CHA 18; saves Dex +9, Wis +7, Cha +9; Perception +7, Stealth +9, passive Perception 17; darkvision 120; resistant to necrotic and to bludgeoning, piercing and slashing from nonmagical attacks; Legendary Resistance (3/Day); Spider Climb; Multiattack (vampire form), two attacks, only one a Bite -- here its Unarmed Strike seizing instead of striking (+9, reach 5, escape DC 18) and then its Bite on the one it holds (+9, 1d6 + 4 piercing plus 3d6 necrotic), its Unarmed Strike (1d8 + 4) in place of either with no one to take; legendary actions (three): Unarmed Strike (1, +9, 1d8 + 4 bludgeoning) and Bite (2). Not built: see the comment above'
  },
  // THE DEATH DOG (2026-12-19, the cutter seat cut-1219; art-wanted 135, his "starts one sonnet cutter for the ones a sonnet can handle"): the SRD 5.1 Death Dog (srd/19-misc-creatures.md)
  // from the mechanics the grid has, its sheet tools/deathdog-sheet.py (the art desk's section 135). A Pocket DM addition, unmet in the story, IN NO FIGHT, ON NO TABLE. BUILT: AC 12,
  // 39 HP, speed 40, darkvision 120, Perception +5 and Stealth +4; Two-Headed (`twoHeads`: advantage on saves against blinded, charmed, deafened, frightened, stunned, unconscious,
  // and +5 to its passive Perception, as the ettin); Multiattack, two Bites, each a DC 12 CON save against the disease -- poisoned (`poison`, the fight's length). NOT BUILT: the
  // disease's daily save and its 5 (1d10) cut to the hit point maximum, and the death at 0 -- days and a cure the grid has no clock for.
  deathdog: {
    name: 'Death Dog', type: 'monstrosity', sheet: 'deathdog_p1', cr: '1', ac: 12, hp: 39, speed: 40, size: 1, reach: 5, darkvision: 120,
    abil: { str: 15, dex: 14, con: 14, int: 3, wis: 13, cha: 6 }, init: 2, perception: 15, stealth: 4,
    saves: { str: 2, dex: 2, con: 2, int: -4, wis: 1, cha: -2 },
    attacks: { bite: { name: 'Bite', atk: 4, dice: '1d6', mod: 2, type: 'piercing', reach: 5, poison: { dc: 12 } } },
    multi: 2, twoHeads: true,
    src: 'SRD 5.1 Death Dog (CR 1, 200 XP; Medium monstrosity, neutral evil): AC 12, 39 HP (6d8 + 12), speed 40; STR 15 DEX 14 CON 14 INT 3 WIS 13 CHA 6; Perception +5, Stealth +4, darkvision 120, passive Perception 15; Two-Headed (advantage on Perception and on saves against being blinded, charmed, deafened, frightened, stunned or knocked unconscious); Multiattack, two Bites +4, reach 5, 1d6 + 2 piercing, and a DC 12 CON save against disease or poisoned until cured (here: the fight). Not built: the daily save and the hit point maximum cut of 5 (1d10) a day'
  },
  // THE PANTHER (2026-12-19, the cutter seat cut-1219; art-wanted 136): the SRD 5.1 Panther (srd/19-misc-creatures.md), its sheet tools/panther-sheet.py. A Pocket DM addition, unmet in
  // the story, IN NO FIGHT, ON NO TABLE (the BEASTS shelf, CR 1/4). BUILT: AC 12, 13 HP, speed 50, climb 40, Perception +4 and Stealth +6; Keen Smell (`keen`, js/rules.js RU.keen);
  // the Claw (+4, 1d4 + 2 slashing, first in its list: the AI's one blow a turn) and the Bite (+4, 1d6 + 2 piercing); Pounce -- a claw after 20 ft or more of moving (`proneMoved`,
  // js/battle.js: the straight line read as the turn's distance moved, as the Harbinger's) plays the sheet's `pounce` row and asks DC 12 STR or prone; any prone target of that claw -- knocked down by it or lying already (his "any prone target") -- takes its Bite as a bonus action at its turn's end (proneBonus,
  // js/traits.js TR.after, the gorgon's charge.bonus shape; 12-19, the bestiary seat bestiary-1219, Griz: "yes to both", on the SRD's "If the target is prone, the panther can make one bite attack").
  panther: {
    name: 'Panther', type: 'beast', sheet: 'panther_p1', cr: '1/4', ac: 12, hp: 13, speed: 50, climbs: 40, size: 1, reach: 5,
    abil: { str: 14, dex: 15, con: 10, int: 3, wis: 14, cha: 7 }, init: 2, perception: 14, stealth: 6,
    saves: { str: 2, dex: 2, con: 0, int: -4, wis: 2, cha: -2 },
    attacks: {
      claw: { name: 'Claw', atk: 4, dice: '1d4', mod: 2, type: 'slashing', reach: 5, row: 'attack', prone: 12, proneMoved: 20, proneBonus: 'bite' },
      bite: { name: 'Bite', atk: 4, dice: '1d6', mod: 2, type: 'piercing', reach: 5, row: 'bite' }
    },
    multi: 1,
    src: 'SRD 5.1 Panther (CR 1/4, 50 XP; Medium beast, unaligned): AC 12, 13 HP (3d8), speed 50, climb 40; STR 14 DEX 15 CON 10 INT 3 WIS 14 CHA 7; Perception +4, Stealth +6, passive Perception 14; Keen Smell; Pounce (a claw after 20 ft straight toward the target: DC 12 STR or prone; then a bonus Bite on the prone); Bite +4 1d6 + 2 piercing, Claw +4 1d4 + 2 slashing'
  },
  // THE MEDUSA (2026-12-19, the cutter seat cut-1219; art-wanted 137): the SRD 5.1 Medusa (srd/monsters/m.md), its sheet tools/medusa-sheet.py. A Pocket DM addition, unmet in the story, IN NO
  // FIGHT, ON NO TABLE (the MONSTROSITIES shelf, CR 6). BUILT: AC 15, 127 HP, speed 30, darkvision 60, Perception +4, Stealth +5, passive 14; Petrifying Gaze on the grid's gaze rule
  // (js/traits.js, the basilisk's: 30 ft, DC 14 CON, the stone begun and restrained, the save again at its next turn's end; `now5`: failed by 5 or more, stone at once; a hero may avert
  // its eyes, and looking in the meantime forces the save; its reflection in bright light -- the steel mirror -- turns it on itself); Multiattack as the SRD gives it -- Snake Hair and two
  // Shortswords in melee, or two Longbow shots at range (`rangedMulti`); Snake Hair +5, 1d4 + 2 piercing plus 4d6 poison; Shortsword +5, 1d6 + 2; Longbow +5, 150/600, 1d8 + 2 plus 2d6 poison.
  medusa: {
    name: 'Medusa', type: 'monstrosity', sheet: 'medusa_p1', cr: '6', ac: 15, armor: 'natural armor', hp: 127, speed: 30, size: 1, reach: 5, darkvision: 60,
    abil: { str: 10, dex: 15, con: 16, int: 12, wis: 13, cha: 15 }, init: 2, perception: 14, stealth: 5,
    saves: { str: 0, dex: 2, con: 3, int: 1, wis: 1, cha: 2 },
    attacks: {
      snakes: { name: 'Snake Hair', atk: 5, dice: '1d4', mod: 2, type: 'piercing', extra: '4d6', extraType: 'poison', reach: 5, row: 'snakes' },
      shortsword: { name: 'Shortsword', atk: 5, dice: '1d6', mod: 2, type: 'piercing', reach: 5, row: 'attack' },
      longbow: { name: 'Longbow', atk: 5, dice: '1d8', mod: 2, type: 'piercing', extra: '2d6', extraType: 'poison', range: [150, 600], ranged: true, row: 'longbow' }
    },
    multi: ['snakes', 'shortsword', 'shortsword'], rangedMulti: ['longbow', 'longbow'], showSkip: ['gaze'], // (the Gaze row plays as the gaze falls on a hero in a fight -- js/traits.js M.gazeSave -- which the test ground's show stages for nothing; the gallery shows it)
    gaze: { range: 30, dc: 14, ab: 'con', stone: true, now5: true, mirror: true, title: 'THE MEDUSA\'S GAZE' },
    src: 'SRD 5.1 Medusa (CR 6, 2,300 XP; Medium monstrosity, lawful evil): AC 15 (natural armor), 127 HP (17d8 + 51), speed 30; STR 10 DEX 15 CON 16 INT 12 WIS 13 CHA 15; Deception +5, Insight +4, Perception +4, Stealth +5, darkvision 60, passive Perception 14; Petrifying Gaze (30 ft, DC 14 CON; failed by 5 or more: petrified at once; otherwise restrained and the save again at the end of its next turn; the eyes may be averted; its own reflection in bright light turns the gaze on itself); Multiattack, three melee (Snake Hair and two Shortswords) or two Longbow; Snake Hair +5 1d4 + 2 piercing plus 4d6 poison; Shortsword +5 1d6 + 2; Longbow +5 150/600 1d8 + 2 plus 2d6 poison'
  },
  // THE GORGON (2026-12-19, the cutter seat cut2-1219; art-wanted 138): the SRD 5.1 Gorgon (srd/monsters/g.md), its sheet tools/gorgon-sheet.py. A Pocket DM addition, unmet in the story,
  // IN NO FIGHT, ON NO TABLE (the MONSTROSITIES shelf, CR 5). BUILT: AC 19, 114 HP, speed 40, Large, darkvision 60, Perception +4, passive 14, immune to petrified; one blow an action (the SRD
  // gives it no Multiattack) -- Gore +8, 2d12 + 5 piercing, or Hooves +8, 2d10 + 5 bludgeoning; Trampling Charge on the grid's charge rule (js/traits.js: 20 ft walked this turn and a
  // gore that hits -- `only` -- DC 16 STR or prone, and its Hooves at the one knocked down as a bonus action at its turn's end -- `bonus`); Petrifying Breath on the grid's breath rule
  // (a 30-ft cone, DC 13 CON, the stone begun and restrained, the save again at the end of the target's next turn, then petrified; Recharge 5-6). NOT BUILT: the charge's "straight
  // toward" (the rule reads the feet walked this turn, as the boar's and the knellback's do). Its sheet's `charge` row (the gallop, head down) plays on the run-in (`gait`, js/battle.js
  // Battle.chargeGait: a walk that brings its turn to 20 ft or more and ends with a foe in reach, its charge unspent; 12-19, the bestiary seat bestiary-1219).
  gorgon: {
    name: 'Gorgon', type: 'monstrosity', sheet: 'gorgon_p1', cr: '5', ac: 19, armor: 'natural armor', hp: 114, speed: 40, size: 2, reach: 5, darkvision: 60,
    abil: { str: 20, dex: 11, con: 18, int: 2, wis: 12, cha: 7 }, init: 0, perception: 14,
    saves: { str: 5, dex: 0, con: 4, int: -4, wis: 1, cha: -2 },
    condImmune: ['petrified'],
    attacks: {
      gore: { name: 'Gore', atk: 8, dice: '2d12', mod: 5, type: 'piercing', reach: 5, row: 'attack' },
      hooves: { name: 'Hooves', atk: 8, dice: '2d10', mod: 5, type: 'bludgeoning', reach: 5, row: 'hooves' }
    },
    multi: 1, charge: { ft: 20, dc: 16, only: 'gore', bonus: 'hooves', gait: 'charge' }, // (gait: its gallop row on the run-in, js/battle.js Battle.chargeGait -- 12-19, Griz: "1 yes to charging gorgon"; the bestiary seat bestiary-1219)
    breath: { name: 'Petrifying Breath', shape: 'cone', ft: 30, ab: 'con', dc: 13, stone: true, recharge: 5 },
    src: 'SRD 5.1 Gorgon (CR 5, 1,800 XP; Large monstrosity, unaligned): AC 19 (natural armor), 114 HP (12d10 + 48), speed 40; STR 20 DEX 11 CON 18 INT 2 WIS 12 CHA 7; Perception +4, condition immunity petrified, darkvision 60, passive Perception 14; Trampling Charge (20 ft straight toward a creature and a gore that hits: DC 16 STR or prone; then one Hooves attack at the prone as a bonus action); Gore +8 2d12 + 5 piercing; Hooves +8 2d10 + 5 bludgeoning; Petrifying Breath (Recharge 5-6): a 30-ft cone, DC 13 CON, a failure begins the stone and restrains, the save again at the end of its next turn: a success ends it, a failure petrifies'
  },
  // THE FEAST (11-26, the Thanksgiving seat; Griz: "Special Thanksgiving LobstaMonkee Fight (as they exist in the gameshow)", then "if we can get them as 'abberations' and into
  // the pocket DM with your map on the pocket DM, I should be able to build the module"): the art desk's three, ours and not the SRD's -- each block its STATBLOCK.md as the
  // art desk wrote it (deep16/_src/<id>/2026-11-26-<NAME>-COMBAT/), every one an ABERRATION on his word (the art desk had a plant, a monstrosity and a construct: the type is
  // all that moved), so the three stand together on the Pocket DM's ABERRATIONS, OOZES, ETC. shelf. Their rules js/feast.js; their sheets tools/jacketbruiser-sheet.py,
  // tools/gallowsgobbler-sheet.py, tools/cranberrycan-sheet.py (cut 11-26); their floor data/maps.js harvestbowl.
  jacketbruiser: {
    name: 'Jacket Bruiser', type: 'aberration', sheet: 'jacketbruiser_p1', cr: '4', ac: 15, armor: 'natural armor', hp: 68, speed: 25, size: 2, reach: 5, darkvision: 60,
    abil: { str: 18, dex: 8, con: 16, int: 3, wis: 10, cha: 5 }, init: -1, perception: 10,
    saves: { str: 4, dex: -1, con: 3, int: -4, wis: 0, cha: -3 },
    // Jacket Punch grapples on a hit (Medium or smaller, escape DC 14, grappled only) while it has no captive; the second punch of its turn is the Fold In when it holds one (js/feast.js)
    attacks: { punch: { name: 'Jacket Punch', atk: 6, dice: '2d6', mod: 4, type: 'bludgeoning', reach: 5, grapple: { dc: 14, max: 1, size: 'M', only: true }, foldIn: true } },
    multi: ['punch', 'punch'],
    // FOLD IN: inside the split jacket -- blinded, restrained, total cover; 2d6 fire at the start of each of its turns; out by an action, STR (Athletics) or DEX (Acrobatics) against
    // DC 14; one at a time (js/engulf.js, kind 'jacket')
    engulf: { kind: 'jacket', size: 'M', max: 1, room: 1, escape: 14, blind: true, cover: true, start: { dice: '2d6', mod: 0, type: 'fire' } },
    // SPLIT JACKET: the first time the baked form reaches 0, the mash at full hit points in its square (js/feast.js; the XP the block's once, when the mash falls)
    split: {
      sheet: 'jacketbruiser_p2', ac: 11, hp: 52, speed: 20, init: 1,
      abil: { str: 14, dex: 12, con: 14, int: 3, wis: 10, cha: 5 }, saves: { str: 2, dex: 1, con: 2, int: -4, wis: 0, cha: -3 },
      attacks: { hurl: { name: 'Steaming Chunk', atk: 4, dice: '1d6', mod: 2, type: 'bludgeoning', extra: '1d6', extraType: 'fire', range: [30, 90], ranged: true, fx: 'row:chunk' } },
      multi: ['hurl', 'hurl']
    },
    src: 'the art desk\'s JACKET-BRUISER (11-26, its STATBLOCK.md; ours, not the SRD\'s), an aberration on Griz\'s word (the art desk\'s Large plant): CR 4 (1,100 XP once, for both forms); Large, two consecutive forms on a 2 x 2 footprint, darkvision 60, passive Perception 10. BAKED: AC 15 (natural armor), 68 HP (8d10 + 24), speed 25; STR 18 DEX 8 CON 16 INT 3 WIS 10 CHA 5; Multiattack, two Jacket Punches +6 2d6+4 bludgeoning, a hit grappling a Medium or smaller (escape DC 14) when it has no captive; the second punch may be Fold In on the grappled one: blinded, restrained, total cover, 2d6 fire at the start of each of its turns, out by an action (STR (Athletics) or DEX (Acrobatics) DC 14). SPLIT JACKET: the first time at 0, its skin bursts, the captive out, the MASH at full HP in its space (excess lost; initiative, conditions and spent actions kept). MASHED: AC 11, 52 HP (7d10 + 14), speed 20; STR 14 DEX 12 CON 14; Double Helping, two Steaming Chunks +4 range 30/90, 1d6+2 bludgeoning plus 1d6 fire. SENSES (ours, 11-10): Stealth none, its DEX check (-1), because a lumbering baked brute with no Stealth on its block; passive Perception 10, because the art desk\'s block: 10 + WIS +0, no Perception skill'
  },
  gallowsgobbler: {
    name: 'Gallows Gobbler', type: 'aberration', sheet: 'gallowsgobbler_p1', cr: '5', ac: 14, armor: 'natural armor', hp: 115, speed: 40, size: 3, reach: 10,
    abil: { str: 20, dex: 14, con: 20, int: 3, wis: 14, cha: 10 }, init: 2, perception: 15,
    saves: { str: 5, dex: 2, con: 5, int: -4, wis: 2, cha: 0 },
    // two talons, each its own roll and target, each its own row (the left and right foot: the art desk's rakes, swapped on the mirrored facings -- tools/gallowsgobbler-sheet.py)
    attacks: {
      lefttalon: { name: 'Left Talon', atk: 8, dice: '2d10', mod: 5, type: 'slashing', reach: 10 },
      righttalon: { name: 'Right Talon', atk: 8, dice: '2d10', mod: 5, type: 'slashing', reach: 10 }
    },
    multi: ['lefttalon', 'righttalon'],
    gobble: { name: 'Gallows Gobble', ft: 30, ab: 'wis', dc: 16, recharge: 5 }, // (its whole action, Recharge 5-6: each enemy within 30 ft that can hear it, WIS DC 16 or frightened of it a minute, the save again at each of its turn ends -- js/feast.js)
    src: 'the art desk\'s GALLOWS-GOBBLER (11-26, its STATBLOCK.md; ours, not the SRD\'s), an aberration on Griz\'s word (the art desk\'s Huge monstrosity): CR 5 (1,800 XP); Huge, 15 x 15 ft (3 x 3 squares); AC 14 (natural armor), 115 HP (10d12 + 50), speed 40; STR 20 DEX 14 CON 20 INT 3 WIS 14 CHA 10; Perception +5, passive Perception 15. Multiattack, a Left Talon and a Right Talon in either order, each target chosen separately: +8, reach 10 ft, 2d10+5 slashing. Gallows Gobble (Recharge 5-6), its whole action: each enemy within 30 ft that can hear it, DC 16 WIS or frightened of it for 1 minute, the save repeated at the end of each of its turns. SENSES (ours, 11-10): Stealth none, its DEX check (+2), because a Huge bird that gobbles to be heard; passive Perception 15, because the art desk\'s block: Perception +5 (WIS +2 and proficiency +3)'
  },
  cranberrycan: {
    name: 'Cranberry Can', type: 'aberration', sheet: 'cranberrycan_p1', cr: '1/2', ac: 14, armor: 'tin shell', hp: 22, speed: 20, size: 1, sizeClass: 'S', reach: 5,
    abil: { str: 8, dex: 14, con: 12, int: 3, wis: 10, cha: 6 }, init: 2, perception: 10,
    saves: { str: -1, dex: 2, con: 1, int: -4, wis: 0, cha: -2 },
    attacks: { shot: { name: 'Cranberry Shot', atk: 4, dice: '1d8', mod: 2, type: 'bludgeoning', range: [30, 90], ranged: true, fx: 'row:berry' } }, // (the berry flies as drawn: js/feast.js)
    multi: 1, immune: ['poison'], condImmune: ['poisoned'],
    closes: true, // (it steps in to its 30 ft before it shoots, and shoots one there first -- js/ai.js shooter; Griz 11-27, "cans only", on the seat's "Should they close to 30 ft?")
    spill: { name: 'Sauce Spill', range: 60, dc: 12, recharge: 5, rounds: 10 }, // (Recharge 5-6: a 10-ft square within 60 ft, the 2014 Grease at DC 12 in cranberry sauce, ten rounds, no concentration -- js/feast.js)
    src: 'the art desk\'s CRANBERRY-CAN (11-26, its STATBLOCK.md; ours, not the SRD\'s), an aberration on Griz\'s word (the art desk\'s Small construct): CR 1/2 (100 XP); Small; AC 14 (tin shell), 22 HP (5d6 + 5), speed 20; STR 8 DEX 14 CON 12 INT 3 WIS 10 CHA 6; immune to poison and the poisoned condition; passive Perception 10. Cranberry Shot: +4, range 30/90, 1d8+2 bludgeoning. Sauce Spill (Recharge 5-6): a point within 60 ft, a 10-ft square centred on it slick with sauce for 1 minute, difficult terrain; DC 12 DEX or prone for those in it, and for any who enter it or end a turn there -- the 2014 Grease, one 2 x 2 patch for 10 rounds, no concentration. SENSES (ours, 11-10): Stealth none, its DEX check (+2), because a tin can that waddles and pours; passive Perception 10, because the art desk\'s block: 10 + WIS +0, no Perception skill'
  },
  // the harpy (10-28, the monster cutter seat on Griz's "filled fresh with harpies - probably a 'make the best of what it gave you' situation";
  // asked 10-08 among "a creature a biome", Web Gulch: deep16-srd-not-yet.md): the SRD 5.1 Harpy from the mechanics the grid has; its sheet
  // tools/harpy-sheet.py (the art desk's ART-14 SE and NE, ART-56 S, E and N). Its club plays `attack`, its claws `claw`.
  harpy: {
    name: 'Harpy', type: 'monstrosity', sheet: 'harpy_p1', cr: '1', ac: 11, hp: 38, speed: 20, fly: 40, size: 1, reach: 5,
    abil: { str: 12, dex: 13, con: 12, int: 7, wis: 10, cha: 13 }, init: 1, perception: 10,
    saves: { str: 1, dex: 1, con: 1, int: -2, wis: 0, cha: 1 },
    attacks: {
      claws: { name: 'Claws', atk: 3, dice: '2d4', mod: 1, type: 'slashing', reach: 5, row: 'claw' },
      club: { name: 'Club', atk: 3, dice: '1d4', mod: 1, type: 'bludgeoning', reach: 5 }
    },
    multi: ['claws', 'club'],
    luringSong: { dc: 11 }, // (Luring Song: every humanoid and giant that hears it, DC 11 WIS or charmed while it sings -- incapacitated, walking to it by the most direct route; saves before damaging terrain, on harm from another, at each turn's end; a save makes one proof against this harpy -- js/monsterrules.js, 10-28)
    src: 'SRD 5.1 Harpy (CR 1, Medium; AC 11, 38 HP, speed 20, fly 40 -- wings in every fight, js/flight-ai.js): Multiattack, its Claws +3 2d4+1 slashing and its Club +3 1d4+1 bludgeoning. The Luring Song since 10-28 (js/monsterrules.js): an action, every humanoid and giant that hears it (300 ft: the whole field, its own side\'s too -- she sings whenever a foe can hear, not weighing them: RULED 10-28, Griz, "I don\'t see why she\'d care, who are we grouping with harpies?") DC 11 WIS or charmed till the song ends -- incapacitated, walking to it by the most direct route each turn, the opportunity attacks taken; a save before stepping into burning ground, on harm from another, and at the end of each of its turns; a save makes one proof against this harpy for the fight; a bonus action each turn after keeps it, and it ends if the harpy is incapacitated. Its Song row plays as it sings (cut 10-28, f903094), its Fly row aloft (f04ec01)'
  },
  cloaker: {
    name: 'Cloaker', type: 'aberration', sheet: 'cloaker_p2', cr: '8', ac: 14, hp: 78, speed: 40, fly: 40, size: 2, reach: 5, darkvision: 60,
    abil: { str: 17, dex: 15, con: 12, int: 13, wis: 12, cha: 14 }, init: 2, perception: 11, stealth: 5, // (Stealth +5, SRD 5.1 -- 11-03)
    saves: { str: 3, dex: 2, con: 1, int: 1, wis: 1, cha: 2 },
    attacks: {
      bite: { name: 'Bite', atk: 6, dice: '2d6', mod: 3, type: 'piercing', reach: 5, grapple: { dc: 16, max: 1, size: 'L' }, autoHitHeld: true, blindHeld: 'always' },
      tail: { name: 'Tail', atk: 6, dice: '1d8', mod: 3, type: 'slashing', reach: 10 }
    },
    // its Moan, Phantasms and Light Sensitivity are the SRD's everywhere, the deep gallery's story cloaker too (11-03, Griz, on the desk's "Keep those two as they are, or follow the
    // SRD?": "SRD except for script and easter egg"): the Moan its action at will -- no recharge -- and one who saves is proof against it (magic.js M.moan); the Phantasms only out of
    // bright light, gone in it, each duplicate at its AC and fooling only eyes (magic.js M.dupesLit, battle.js attack); bright light its disadvantage and no lost turn
    // (`lightSensitive: 'srd'`, magic.js brighten -- the 8-bit's recoil stays the drow's and the duergar's). `phantasms: 'bloodied'` is when the AI casts it, not a rule
    multi: ['bite', 'tail'], moan: { dc: 13 }, phantasms: 'bloodied', transfer: true, lightSensitive: 'srd',
    // the SRD's cloaker everywhere but the story (battle.js makeFoe, Battle.isStory -- RULED 10-06, Griz: "Story Cloaker is riding as is for the time being, it's an easter egg
    // one. Cloaker's that are used in the Pocket DM should match SRD"): its bite attaches to one Large or smaller and rides it, over the head -- blinded, no breath -- when it had
    // advantage, and bites that one at advantage after; a DC 16 STR check, an action, pulls it off (the darkmantle's machinery: battle.js mount, exec 'detach'); Damage Transfer to
    // the one it rides (battle.js hurt). The story's grip above stays the deep gallery's
    srd: { attacks: { bite: { name: 'Bite', atk: 6, dice: '2d6', mod: 3, type: 'piercing', reach: 5, attach: { dc: 16, large: true }, rides: true }, tail: { name: 'Tail', atk: 6, dice: '1d8', mod: 3, type: 'slashing', reach: 10 } } },
    src: 'SRD 5.1 Cloaker (CR 8, fly 40 read as moving 40); content/monsters.json cloaker: the story\'s bite engulfs (read as a grip, escape DC 16, its bite then always lands, the one inside blinded); Damage Transfer (it keeps half rounded down); Moan (WIS 13 or frightened till the end of its next turn, at will, a save proof against it); Phantasms (three duplicates once a fight, not in bright light, gone in it; the AI casts it when bloodied); Light Sensitivity (disadvantage in bright light)'
  },
  // a patrol lady of the Dominion (the Snoot mode, 10-15 -- Griz: "there wasn't any warlocks when I ran the party into a dominion fight"): one rides
  // each of its wagons, a warlock of the Mirror -- Amara's numbers (warlock 5 at her register's hit points, two beams of Eldritch Blast, the Mirror's
  // eye), unnamed and without her list; she stands with her soldiers (no flight: the Snoot's fight is the road's). The Snoot's band sends one for
  // each wagon whose lady still lives (snoot-mode/js/rules.js SN.band), and one who falls here falls on its map
  patrollady: {
    name: 'Patrol Lady', type: 'humanoid', sheet: 'dmladymirror_p2', humanoid: true, cr: '3', ac: 13, hp: 45, speed: 30, size: 1, reach: 5,
    abil: { str: 9, dex: 14, con: 12, int: 12, wis: 11, cha: 17 }, init: 2, perception: 10,
    saves: { str: -1, dex: 2, con: 1, int: 1, wis: 2, cha: 5 },
    attacks: { blast: { name: 'Eldritch Blast', atk: 6, dice: '1d10', mod: 3, type: 'force', ranged: true, spell: true, range: [120, 120], fx: 'fire' } },
    multi: ['blast', 'blast'], mirrorEye: true, build: 'patrolladyw', // (10-17: built as a warlock 5 of the Mirror with the Pact of the Blade and a list of her own, js/classes.js NPC.NAMED; the attack above stands if the build cannot)
    src: 'the Snoot mode\'s Dominion wagons (snoot-mode/js/data.js SN.DOMINION: "the lady a CHAINMAIL warlock", Kat\'s wagon loadout): Amara\'s sheet above, unnamed -- the seat\'s draft, invented.json#patrol-lady-grid -- SENSES (ours, 11-10): Stealth none, its DEX check (+2), because a warlock in chain mail; passive Perception 10, because 10 + WIS +0'
  },
  // THE SNOOT'S THREE PATROL LADIES, ONE A PATRON (2026-11-25, the seat snoot-1125 -- RULED, Griz: "1 - we need all 3 patron specific patrol ladys for the snoot, each with
  // flavored spell list"): the lady above, built each by her patron's list (js/classes.js NPC.NAMED patrolladyfiendw, patrolladymirrorw, patrolladyfaew) -- Savine's wagon
  // the Fiend's, the Old One's the Mirror's (her eye with her), Tronu's the Fae King's (snoot-mode/js/data.js SN.DOMINION). `seatAs`: a wagon fight's lady's spot seats each
  // (js/battle.js roster). Today's patrol-lady figure till art-wanted 101 comes back recoloured by patron (his "4 - Let the cutter propose the colors as well")
  patrolladyfiend: {
    name: 'Patrol Lady (the Fiend)', type: 'humanoid', sheet: 'dmladyfiend_p2', humanoid: true, cr: '3', ac: 13, hp: 45, speed: 30, size: 1, reach: 5, seatAs: 'patrollady',
    abil: { str: 9, dex: 14, con: 12, int: 12, wis: 11, cha: 17 }, init: 2, perception: 10,
    saves: { str: -1, dex: 2, con: 1, int: 1, wis: 2, cha: 5 },
    attacks: { blast: { name: 'Eldritch Blast', atk: 6, dice: '1d10', mod: 3, type: 'force', ranged: true, spell: true, range: [120, 120], fx: 'fire' } },
    multi: ['blast', 'blast'], build: 'patrolladyfiendw',
    src: 'the Snoot mode\'s Dominion wagons: Savine\'s wagon\'s lady, a warlock 5 of the Fiend -- the patrol lady\'s numbers above with her patron\'s list (invented.json#patrol-ladies-by-patron) -- SENSES (ours, 11-10): Stealth none, its DEX check (+2), because a warlock in chain mail; passive Perception 10, because 10 + WIS +0'
  },
  patrolladymirror: {
    name: 'Patrol Lady (the Mirror)', type: 'humanoid', sheet: 'dmladymirror_p2', humanoid: true, cr: '3', ac: 13, hp: 45, speed: 30, size: 1, reach: 5, seatAs: 'patrollady',
    abil: { str: 9, dex: 14, con: 12, int: 12, wis: 11, cha: 17 }, init: 2, perception: 10,
    saves: { str: -1, dex: 2, con: 1, int: 1, wis: 2, cha: 5 },
    attacks: { blast: { name: 'Eldritch Blast', atk: 6, dice: '1d10', mod: 3, type: 'force', ranged: true, spell: true, range: [120, 120], fx: 'fire' } },
    multi: ['blast', 'blast'], mirrorEye: true, build: 'patrolladymirrorw',
    src: 'the Snoot mode\'s Dominion wagons: the Old One\'s wagon\'s lady, a warlock 5 of the Mirror (its eye, RULED 09-28) -- the patrol lady\'s numbers above with her patron\'s list (invented.json#patrol-ladies-by-patron) -- SENSES (ours, 11-10): Stealth none, its DEX check (+2), because a warlock in chain mail; passive Perception 10, because 10 + WIS +0'
  },
  patrolladyfae: {
    name: 'Patrol Lady (the Fae King)', type: 'humanoid', sheet: 'dmladyfae_p2', humanoid: true, cr: '3', ac: 13, hp: 45, speed: 30, size: 1, reach: 5, seatAs: 'patrollady',
    abil: { str: 9, dex: 14, con: 12, int: 12, wis: 11, cha: 17 }, init: 2, perception: 10,
    saves: { str: -1, dex: 2, con: 1, int: 1, wis: 2, cha: 5 },
    attacks: { blast: { name: 'Eldritch Blast', atk: 6, dice: '1d10', mod: 3, type: 'force', ranged: true, spell: true, range: [120, 120], fx: 'fire' } },
    multi: ['blast', 'blast'], build: 'patrolladyfaew',
    src: 'the Snoot mode\'s Dominion wagons: Tronu\'s wagon\'s lady, a warlock 5 of the Pact of the Fae King -- the patrol lady\'s numbers above with her patron\'s list (invented.json#patrol-ladies-by-patron) -- SENSES (ours, 11-10): Stealth none, its DEX check (+2), because a warlock in chain mail; passive Perception 10, because 10 + WIS +0'
  },
  amara: {
    named: true, name: 'Amara', type: 'humanoid', sheet: 'amara_p2', cr: '3', ac: 13, hp: 45, speed: 30, size: 1, reach: 5, // (sheet: the art desk's HALFWAY-INN-AMARA-COMBAT since 11-04, art-wanted section 35, tools/amara-sheet.py -- idle, walk, run, cast, flinch, fall, prone in eight facings; amara_p1, the old render, kept beside it) (hp: warlock 5 at a max d8+1 a level, RULED 09-28; the speed, size and reach sat behind this comment from e8435b3 to 09-28, so she had none)
    abil: { str: 9, dex: 14, con: 12, int: 12, wis: 11, cha: 17 }, init: 2, perception: 10,
    saves: { str: -1, dex: 2, con: 1, int: 1, wis: 2, cha: 5 },
    attacks: { blast: { name: 'Eldritch Blast', atk: 6, dice: '1d10', mod: 3, type: 'force', ranged: true, spell: true, range: [120, 120], fx: 'fire' } },
    multi: ['blast', 'blast'], flees: true, darkness: { r: 15, range: 60 }, mirrorEye: true, build: 'amara', // (09-28: built as warlock 5 of the Mirror with her register's spells, js/classes.js NPC.NAMED; this sheet's numbers stand) // (the Mirror's eye: RULED 09-28, all the Mirror's warlocks; magic.js inMirror)
    src: 'content/monsters.json amara (the 8-bit game\'s own warlock): two beams of Eldritch Blast; when she runs, Darkness first (npcs-by-location.md her spells: darkness; module-halfway-inn.md "darkness over the yard"). No Devil\'s Sight: she is as blind in it as anyone -- SENSES (ours, 11-10): Stealth none, its DEX check (+2), because she runs behind Darkness, not by sneaking; passive Perception 10, because 10 + WIS +0'
  },
  willem: {
    named: true, name: 'Willem Glass', type: 'humanoid', sheet: 'willemglass_p2', cr: '3', ac: 12, hp: 35, speed: 30, size: 1, reach: 5, // (sheet: the art desk's HALFWAY-INN-WILLEM-COMBAT-SE and -REMAINING since 11-05, art-wanted section 35, tools/willem-sheet.py -- idle, walk, run, cast, traces, flinch, fall, prone in eight facings; willemglass_p1, the mannequin render, kept beside it) (hp: wizard 5 at a max d6+1 a level, RULED 09-28; the same lost line as Amara's)
    abil: { str: 9, dex: 14, con: 12, int: 17, wis: 12, cha: 11 }, init: 2, perception: 11,
    saves: { str: -1, dex: 2, con: 1, int: 5, wis: 3, cha: 0 },
    attacks: { frost: { name: 'Ray of Frost', atk: 6, dice: '2d8', mod: 0, type: 'cold', ranged: true, spell: true, range: [60, 60], fx: 'bolt' } },
    multi: 1, flees: true, phantasms: 'start', build: 'willem', // (09-28: built as wizard 5 with his register's spells -- Mirror Image is the spell now, js/classes.js)
    src: 'content/monsters.json willem (the 8-bit game\'s own illusionist): Ray of Frost; Phantasms at once (three false images); he gives ground toward the horses, shooting -- SENSES (ours, 11-10): Stealth none, its DEX check (+2), because an illusionist hides by his Phantasms, not by Stealth; passive Perception 11, because 10 + WIS +1', todo: 'the ray\'s slow is not read'
  },
  // the cleric at Deepholm's door (the 8-bit game's deep.js EV.torvald, HOLD HIM; Griz 09-28: "under most circumstances it
  // shouldn't end in a fight, but given the weight of the scene ... redo it in 16"): a remedy in his pack for someone sick up
  // top, and he will not be held. He yields when he is beaten (`yields`: at half his hit points, standing, the fight is over)
  // (his own drawn fight figure since 11-21, the art desk's ART-147-COMBAT -- the mace and Dvalgarda's disc, his spells on its Cast row, and his yield sat
  // on its Sit row, js/battle.js Battle.sitYielded: torvald_p2, tools/silversands-fight-sheet.py, the cutter seat cutter-1121; the LPC torvald_p0 retires)
  torvald: {
    name: 'Dwarf Cleric', type: 'humanoid', sheet: 'torvald_p2', cr: '3', ac: 13, hp: 50, speed: 25, size: 1, reach: 5, darkvision: 60, // (hp: cleric 5 at a max d8+2 a level, RULED 09-28)
    abil: { str: 14, dex: 10, con: 14, int: 11, wis: 16, cha: 13 }, init: 0, perception: 13,
    saves: { str: 2, dex: 0, con: 2, int: 0, wis: 5, cha: 3 },
    attacks: { mace: { name: 'Mace', atk: 4, dice: '1d6', mod: 2, type: 'bludgeoning', reach: 5 } },
    multi: 1, yields: true, resist: ['poison'], build: 'torvald', // (09-28: built as cleric 5 with the SRD Priest's list, js/classes.js NPC.NAMED)
    // the cleric's kit (review 09-28 #1) was a stand-in weave (the spirits as a line, Hold once); since 09-28 he casts the real spells:
    // Spirit Guardians as the ring, Spiritual Weapon, Sanctuary, Guiding Bolt, Sacred Flame, Hold Person (js/classes.js NPC.NAMED.torvald)
    src: 'content/monsters.json torvald (the Dwarf Cleric: AC 13, mace +4 1d6+2; Spirit Guardians 3d8 radiant WIS 13 half recharge 5; Hold once WIS 13; poison resistance; yields at half, the 8-bit battle.js) -- SENSES (ours, 11-10): Stealth none, its DEX check (+0), because a dwarf cleric in armour; passive Perception 13, because 10 + WIS +3, no Perception skill'
  },
  // ------------------------------------------------------------------ batch six (09-27): the causeway, the cut, the roper, the settling pools
  // the spirit naga (deep.js S.naga, leg four): "Halfway over, the water stands up." It keeps to the black water (bound '~'),
  // bites at ten feet, and has the spell-weaver's routine (ai.js weaver): Hold once, lightning along the water
  naga: {
    name: 'Spirit Naga', type: 'monstrosity', sheet: 'naga_p2', cr: '8', ac: 15, hp: 75, speed: 40, size: 2, reach: 10, darkvision: 60,
    abil: { str: 18, dex: 17, con: 14, int: 16, wis: 15, cha: 16 }, init: 3, perception: 12,
    saves: { str: 4, dex: 6, con: 5, int: 3, wis: 5, cha: 6 },
    attacks: { bite: { name: 'Bite', atk: 7, dice: '1d6', mod: 4, type: 'piercing', reach: 10, save: { ab: 'con', dc: 13, dice: '7d8', type: 'poison', half: true } } },
    multi: 1, immune: ['poison'], bound: '~', condImmune: ['charmed', 'poisoned'], // (SRD 5.1 condition immunities charmed, poisoned; the 8-bit sheet had poisoned only, 10-02 runner)
    // the SRD Spirit Naga's list (RULED 09-28): a 10th-level caster, INT, DC 14, +6 -- Ray of Frost, Sleep, Hold Person, Lightning Bolt
    // built; Blight and Dimension Door since built (4th level); Charm Person added 10-02 (SRD 5.1, a 1st-level slot); Dominate Person since 10-06 (its two 5th-level slots; the grid's rules lane, js/grimoire.js dominate);
    // Detect Thoughts and Water Breathing (SRD) have no fight use, Mage Hand, Minor Illusion and Detect Magic are not on the grid; the old weave retired
    caster: { lvl: 10, ab: 'int', dc: 14, atk: 6, slots: [4, 3, 3, 3, 2], known: ['rayoffrost', 'sleep', 'charmperson', 'holdperson', 'lightningbolt', 'blight', 'dimensiondoor', 'dominateperson'] },
    src: 'SRD 5.1 Spirit Naga (CR 8); content/monsters.json naga (since 09-28 its SRD list: `caster`; Charm Person 10-02); condition immunities charmed, poisoned (SRD 5.1, 10-02 runner); its rejuvenation (back in 1d6 days) is the story\'s, not a fight\'s'
  },
  // the made road's cut (deep.js S.elemental): "the cut's walls move"
  earthelemental: {
    name: 'Earth Elemental', type: 'elemental', sheet: 'earthelemental_p2', cr: '5', ac: 17, hp: 126, speed: 30, size: 2, reach: 10, darkvision: 60, blindsight: 60, tremor: true, // (tremorsense: magic.js seeWhy, 10-08)
    abil: { str: 20, dex: 8, con: 20, int: 5, wis: 10, cha: 5 }, init: -1, perception: 10,
    saves: { str: 5, dex: -1, con: 5, int: -3, wis: 0, cha: -3 },
    attacks: { slam: { name: 'Slam', atk: 8, dice: '2d8', mod: 5, type: 'bludgeoning', reach: 10 } },
    multi: ['slam', 'slam'], resist: ['mundane'], vulnerable: ['thunder'], immune: ['poison'], earthGlide: true, burrow: 30, inorganic: true, // (burrow 30: SRD 5.1 "Speed 30 ft., burrow 30 ft." -- missing till 10-08, so it never went under; its new sheet's Sink and Rise play on js/ai.js sink/rise, the xorn's way) condImmune: ['exhaustion', 'paralyzed', 'petrified', 'poisoned', 'unconscious', 'asleep'], // (SRD 5.1 exhaustion, paralyzed, petrified, poisoned, unconscious; 'asleep' is this grid's unconscious from Sleep and Eyebite -- the 8-bit sheet had paralyzed, poisoned; 10-02 runner)
    src: 'SRD 5.1 Earth Elemental (CR 5, Large, slam reach 10 ft); content/monsters.json earthelemental: resists plain steel, thunder hurts it double, immune to poison; Earth Glide: through the rock, standing only on open ground (js/grid.js, 09-28); condition immunities exhaustion, paralyzed, petrified, poisoned, unconscious (SRD 5.1; 10-02 runner); it has blindsight 60 where the SRD gives tremorsense 60 (sense not changed yet)'
  },
  // the water elemental (SRD 5.1, CR 5, Large): the Black Water's, in the spirit naga's place since 10-14 (Griz, 10-13: "re spirit naga - we got water
  // elemental art waiting, we'll swap them out - text sounds more like them than naga as I recall anyway"). Two Slams, or its Whelm (recharge 4-6:
  // js/ai.js whelm, drown); a friend beside it pulls the held out (battle.js PULL OUT); cold freezes it (battle.js hurt, grimoire.js onStart)
  waterelemental: {
    name: 'Water Elemental', type: 'elemental', sheet: 'waterelemental_p2', cr: '5', ac: 14, hp: 114, speed: 30, size: 2, reach: 5, darkvision: 60,
    abil: { str: 18, dex: 14, con: 18, int: 5, wis: 10, cha: 8 }, init: 2, perception: 10,
    saves: { str: 4, dex: 2, con: 4, int: -3, wis: 0, cha: -1 },
    attacks: { slam: { name: 'Slam', atk: 7, dice: '2d8', mod: 4, type: 'bludgeoning', reach: 5 } },
    multi: ['slam', 'slam'], resist: ['acid', 'mundane'], immune: ['poison'], swims: true, freeze: true,
    whelm: { dc: 15, escape: 14, dice: '2d8', mod: 4, recharge: 4 },
    condImmune: ['exhaustion', 'grappled', 'paralyzed', 'petrified', 'poisoned', 'prone', 'restrained', 'unconscious'],
    src: 'SRD 5.1 Water Elemental (CR 5, Large; AC 14, 114 HP, speed 30, swim 90): two Slams +7 2d8+4; Whelm (recharge 4-6) read as on those beside it, the cube\'s Engulf\'s way -- Water Form (it may stop in a hostile creature\'s space) is not on the grid, nor a swim speed of its own (it swims, at 30); Freeze; resists acid and plain weapons, immune to poison, its condition immunities (10-14)'
  },
  // the roper on leg two's fork (deep.js S.roper): it looks like the stalagmites until it doesn't (hidden at the start)
  roper: {
    name: 'Roper', type: 'monstrosity', sheet: 'roper_p1', cr: '5', ac: 20, hp: 93, speed: 10, climbs: 10, size: 2, reach: 5, darkvision: 60,
    abil: { str: 18, dex: 8, con: 17, int: 7, wis: 16, cha: 6 }, init: -1, perception: 16, stealth: 5,
    saves: { str: 4, dex: -1, con: 3, int: -2, wis: 3, cha: -2 },
    attacks: {
      tendril: { name: 'Tendril', atk: 7, dice: '1d1', mod: -1, type: 'bludgeoning', reach: 50, grapple: { dc: 15, max: 6 }, holdOnly: true, weakens: true, tendril: { ac: 20, hp: 10, immune: ['poison', 'psychic'], breakDC: 15 } }, // (tendril: a thing on the grid, riding the grip -- struck at through the held one's square or broken with a STR check, and the grip ends with it: js/battle.js tendrilOn, strikeTendril, exec breaktendril; 10-02)
      bite: { name: 'Bite', atk: 7, dice: '4d8', mod: 4, type: 'piercing', reach: 5 }
    },
    multi: ['tendril', 'tendril', 'tendril', 'tendril', 'bite'], reel: 25, condImmune: [], spiderClimb: true, /* (SRD 5.1 Roper, Spider Climb -- flagged 12-08, art 118) */ // (SRD 5.1 gives the roper no condition immunity; the 8-bit sheet's prone is overridden by this empty list -- battle.js reads d.condImmune before content/monsters.json, 10-02 runner)
    src: 'SRD 5.1 Roper (CR 5, Large): four tendrils at 50 ft (grappled, restrained, escape DC 15; up to six held, one a tendril), then Reel (each one held pulled up to 25 ft straight toward it: js/ai.js reel), then the bite (10-01e, Griz: "we\'ve often been too lenient, 4 please" -- it had two, and each hit dragged its one all the way in); content/monsters.json roper; the tendril\'s grip weakens (disadvantage on STR checks and saves while held: js/traits.js, 09-28); each tendril a thing to strike (AC 20, 10 HP, immune to poison and psychic) or break (an action, a DC 15 STR check), and a tendril lost is one fewer to grab with till its next turn (10-02, handoff-2026-10-01-the-tendrils-and-ready: js/battle.js strikeTendril, exec breaktendril, tendrilGone; js/rules.js startTurn); no condition immunity (SRD 5.1: the 8-bit sheet\'s prone taken off, 10-02 runner)'
  },
  darkmantle: {
    name: 'Darkmantle', type: 'monstrosity', sheet: 'darkmantle_p2', cr: '1/2', ac: 11, hp: 22, speed: 30, fly: 30, size: 1, reach: 5, blindsight: 60, blind: true, darknessAura: true,
    abil: { str: 16, dex: 12, con: 13, int: 2, wis: 10, cha: 5 }, init: 1, perception: 10, stealth: 3,
    saves: { str: 3, dex: 1, con: 1, int: -4, wis: 0, cha: -3 },
    attacks: { crush: { name: 'Crush', atk: 5, dice: '1d6', mod: 3, type: 'bludgeoning', reach: 5, attach: { dc: 13 }, rides: true } }, // (SRD 5.1, RULED 10-01 "go SRD": it attaches -- no grapple, no restraint; it rides the one it is on, battle.js mount; over the head, blinding, when it had advantage on a Medium or smaller; STR 13 to pull it off, an action -- the one it is on, or anyone beside)
    multi: 1, src: 'SRD 5.1 Darkmantle (CR 1/2, fly 30 read as moving 30); content/monsters.json darkmantle'
  },
  // the Warrens' settling pools (events.js, warrens_d): the ochre jelly and the gray ooze
  ochrejelly: {
    name: 'Ochre Jelly', type: 'ooze', sheet: 'ochrejelly_p2', small: 'ochrejellym_p2', cr: '2', ac: 8, hp: 45, speed: 10, climbs: 10, size: 2, reach: 5, blindsight: 60, blind: true,
    abil: { str: 15, dex: 6, con: 14, int: 2, wis: 6, cha: 1 }, init: -2, perception: 8,
    saves: { str: 2, dex: -2, con: 2, int: -4, wis: -2, cha: -5 },
    attacks: { pseudopod: { name: 'Pseudopod', atk: 4, dice: '2d6', mod: 2, type: 'bludgeoning', extra: '1d6', extraType: 'acid', reach: 5 } },
    multi: 1, resist: ['acid'], immune: ['lightning', 'slashing'], split: true, spiderClimb: true, /* (SRD 5.1 Ochre Jelly, Spider Climb -- flagged 12-08, art 118) */ condImmune: ['blinded', 'charmed', 'deafened', 'exhaustion', 'frightened', 'prone', 'asleep'],
    src: 'SRD 5.1 Ochre Jelly (CR 2, Large): Split on slashing or lightning, like the pudding; content/monsters.json ochrejelly; condition immunities blinded, charmed, deafened, exhaustion, frightened, prone (SRD 5.1; the 8-bit sheet had blinded, frightened, prone, asleep -- asleep kept; 10-02 runner)'
  },
  grayooze: {
    name: 'Gray Ooze', type: 'ooze', sheet: 'grayooze_p2', cr: '1/2', ac: 8, hp: 22, speed: 10, climbs: 10, size: 1, reach: 5, blindsight: 60, blind: true,
    abil: { str: 12, dex: 6, con: 16, int: 1, wis: 6, cha: 2 }, init: -2, perception: 8, stealth: 2,
    saves: { str: 1, dex: -2, con: 3, int: -5, wis: -2, cha: -4 },
    attacks: { pseudopod: { name: 'Pseudopod', atk: 3, dice: '1d6', mod: 1, type: 'bludgeoning', extra: '2d6', extraType: 'acid', reach: 5 } },
    multi: 1, resist: ['acid', 'cold', 'fire'], corrosive: 'metal', condImmune: ['blinded', 'charmed', 'deafened', 'exhaustion', 'frightened', 'prone', 'asleep'],
    src: 'SRD 5.1 Gray Ooze (CR 1/2); content/monsters.json grayooze; condition immunities blinded, charmed, deafened, exhaustion, frightened, prone (SRD 5.1; the 8-bit sheet had blinded, frightened, prone, asleep -- asleep kept; 10-02 runner); Corrode Metal: -1 to a nonmagical metal weapon that hits it, -1 AC to metal armour its pseudopod hits (js/traits.js, 09-28)', todo: 'the SRD\'s wear is permanent: the grid keeps it to the fight till the 8-bit\'s gear can wear (his word)'
  },
  // ------------------------------------------------------------------ the water, hand-waved (09-27, Griz: "we'll probably hand wave the chuul fight
  // rather than add swimming"): what lives in the water keeps to it or comes out of it; nobody swims
  // the Keeper of the flooded stair (events.js S.stair, Pete's Five): "It never left its water; it only let go."
  keeper: {
    name: 'The Keeper', type: 'elemental', named: true, sheet: 'keeper_p2', cr: '3', ac: 13, hp: 100, speed: 60, size: 2, reach: 10, blindsight: 30, blind: true,
    abil: { str: 17, dex: 16, con: 13, int: 11, wis: 10, cha: 10 }, init: 3, perception: 10, stealth: 7,
    saves: { str: 3, dex: 3, con: 1, int: 0, wis: 0, cha: 0 },
    // 10-03, Griz's design (handoff-2026-10-02-the-keeper.md; js/keeper.js): above the water a Slam (his "knock prone%": a DC 15 STR save, "using himself is more
    // forceful than the wave") and, every round as a bonus action, the Wave; Constrict and Drag Under are retired ("wave replaces grab-and-drag")
    attacks: {
      slam: { name: 'Slam', atk: 5, dice: '2d6', mod: 3, type: 'bludgeoning', reach: 10, prone: 15 }
    },
    multi: ['slam'], resist: ['fire'], immune: ['poison'], condImmune: ['prone'], bound: '~', // (RULED 10-04, Griz: "if water elementals are immune, he would be as well" -- the SRD water elemental and water weird are immune to prone; his Slam and Wave still knock the party down)
    src: 'ours (invented.json #the-keeper): the 8-bit game\'s Keeper, once the SRD 5.1 Water Weird\'s numbers (AC 13, 58 HP, blindsight 30, reach 10), now its own: 100 HP (benched 10-03: at 58 the four at levels 3-5 kill it in 2.5-3.6 rounds, before the deep comes into play), Slam (DC 15 STR or prone), the Wave (bonus action, DC 13 STR; the backwash sweeps the prone toward the deep), washes one into the deep and floods it (AC 10 in the water), the Ice Wall (3 uses) -- js/keeper.js; the signature rules are not the SRD\'s -- SENSES (ours, 11-10): Stealth +7, because a thing of the water that starts unseen in it: expertise, DEX +3, proficiency +2 twice; passive Perception 10, because 10 + WIS +0, its blindsight 30 does its watching'
  },
  // THE LADDER'S KEEPER (10-03, Griz: the ladder's fight is the old fight unchanged): the record of `keeper` as it is on origin/main before the Keeper work landed (ed7be2a),
  // word for word but for its key -- Constrict and Drag Under, 58 HP, the keeper_p1 stand-in -- so none of js/keeper.js (which keys on kind `keeper`) touches it. Only data/fights.js
  // keeper-ladder fields it; the Pocket DM keeps it out (js/pocket.js PK.NAMED_OUT); dev/keeper-probe.py diffs it against main's.
  keeperold: {
    name: 'The Keeper', type: 'elemental', named: true, sheet: 'keeper_p1', cr: '3', ac: 13, hp: 58, speed: 60, size: 2, reach: 10, blindsight: 30, blind: true,
    abil: { str: 17, dex: 16, con: 13, int: 11, wis: 10, cha: 10 }, init: 3, perception: 10, stealth: 7,
    saves: { str: 3, dex: 3, con: 1, int: 0, wis: 0, cha: 0 },
    attacks: {
      constrict: { name: 'Constrict', atk: 5, dice: '1d6', mod: 3, type: 'bludgeoning', reach: 10, grapple: { dc: 13, max: 1 }, pull: true },
      drown: { name: 'Drag Under', atk: 5, dice: '2d6', mod: 0, type: 'bludgeoning', reach: 10, needsHeld: true, autoHitHeld: true, pull: true }
    },
    multi: ['constrict', 'drown'], resist: ['fire'], immune: ['poison'], bound: '~',
    src: 'content/monsters.json keeper (the 8-bit game\'s own, the SRD 5.1 Water Weird\'s numbers): Constrict grips (escape DC 13), Drag Under always lands on the one it holds; it keeps to its water and starts unseen in it -- SENSES (ours, 11-10): Stealth +7, because a thing of the water that starts unseen in it: expertise, DEX +3, proficiency +2 twice; passive Perception 10, because 10 + WIS +0, its blindsight 30 does its watching'
  },
  // the chuul off the point (events.js S.lakeFight, the base game's capstone): it comes up out of the deep and can come ashore
  chuul: {
    name: 'Chuul', type: 'aberration', sheet: 'chuul_p2', cr: '4', ac: 16, hp: 93, speed: 30, size: 2, reach: 10, darkvision: 60,
    abil: { str: 19, dex: 10, con: 16, int: 5, wis: 11, cha: 5 }, init: 0, perception: 14,
    saves: { str: 4, dex: 0, con: 3, int: -3, wis: 0, cha: -3 },
    attacks: {
      pincer: { name: 'Pincer', atk: 6, dice: '2d6', mod: 4, type: 'bludgeoning', reach: 10, grapple: { dc: 14, max: 2, only: true, size: 'L', claws: true } }, // (only: grappled, not restrained -- SRD 5.1's chuul, 10-06; its frog and the otyugh do restrain)
      // (claws: A HOUSE RULE, RULED 11-06 -- Griz to the lanes desk: "i'm tempted to break the SRD and have it actually have the grappled character in its claws, discuss", then "Yeah, the lake fight is
      // climax, we should go fancy. Can we make a successful grab look like a lunge-return to actual position?" -- the desk's lean taken whole: the one a pincer takes hold of is pulled in from its
      // 10-ft reach to its side at the grab, the chuul lunging out and back to its own square, and is carried in its claws -- the SRD's carry, at half speed; it never carries a hero into the
      // deep, only the inn lady goes down (js/battle.js Battle.clawIn, js/secondact.js the take). The SRD's chuul holds at reach and does not pull: the pull is the break)
      tentacles: { name: 'Tentacles', noRoll: true, atk: 0, dice: '0', mod: 0, type: 'poison', reach: 10, needsHeld: true, paralyze: { dc: 13 } } // (SRD 5.1: "One creature grappled by the chuul must succeed on a DC 13 Constitution saving throw" -- no attack roll, no damage: battle.js Battle.noRollOn; 11-10, his record of 11-09, RULED "fix": it was a +6 attack for 1d1-1)
    },
    multi: ['pincer', 'pincer', 'tentacles'], immune: ['poison'], swims: true,
    src: 'SRD 5.1 Chuul (CR 4, Large): two pincers (reach 10, grappled, escape DC 14), the tentacles on one it holds (CON 13 or poisoned and paralyzed); content/monsters.json chuul. It swims: the water does not slow it. HOUSE RULE (11-06, his word): the one a pincer grapples is pulled in from its reach and carried in its claws -- never a hero into the deep'
  },
  // the Hex floor (events.js, Fight Night's floor): brawlers and a card bruiser, the ladder's level-1 set piece
  brawler: {
    name: 'Bar Brawler', type: 'humanoid', sheet: 'brawler_p1', cr: '1/8', ac: 12, armor: 'leather armor', hp: 11, speed: 30, size: 1, reach: 5,
    abil: { str: 11, dex: 12, con: 12, int: 10, wis: 10, cha: 10 }, init: 1, perception: 10,
    saves: { str: 0, dex: 1, con: 1, int: 0, wis: 0, cha: 0 },
    attacks: { fists: { name: 'Fists', atk: 3, dice: '1d4', mod: 1, type: 'bludgeoning', reach: 5 } },
    multi: 1, src: 'content/monsters.json brawler (the Hex floor) -- SENSES (ours, 11-10): Stealth none, its DEX check (+1), because tavern muscle; passive Perception 10, because 10 + WIS +0'
  },
  cardbruiser: {
    name: 'Card Bruiser', type: 'humanoid', sheet: 'crewman_p1', cr: '1/4', ac: 12, armor: 'leather armor', hp: 22, speed: 30, size: 1, reach: 5,
    abil: { str: 14, dex: 12, con: 13, int: 9, wis: 10, cha: 10 }, init: 1, perception: 10,
    saves: { str: 2, dex: 1, con: 1, int: -1, wis: 0, cha: 0 },
    attacks: { club: { name: 'Cudgel', atk: 4, dice: '1d6', mod: 2, type: 'bludgeoning', reach: 5 } },
    multi: 1, src: 'content/monsters.json cardbruiser (the Hex card\'s first bout); the crewman\'s sheet -- SENSES (ours, 11-10): Stealth none, its DEX check (+1), because tavern muscle on the crewman (Thug) sheet, which has no Stealth; passive Perception 10, because 10 + WIS +0'
  },
  // the xorns in the seam (deep.js S.xorn, leg three)
  xorn: {
    name: 'Xorn', type: 'elemental', sheet: 'xorn_p1', cr: '5', ac: 19, hp: 73, speed: 20, size: 1, reach: 5, darkvision: 60, blindsight: 60, tremor: true, // (tremorsense: magic.js seeWhy, 10-08)
    abil: { str: 17, dex: 10, con: 22, int: 11, wis: 10, cha: 11 }, init: 0, perception: 16, stealth: 3,
    saves: { str: 3, dex: 0, con: 6, int: 0, wis: 0, cha: 0 },
    attacks: { claw: { name: 'Claw', atk: 6, dice: '1d6', mod: 3, type: 'slashing', reach: 5 }, bite: { name: 'Bite', atk: 6, dice: '3d6', mod: 3, type: 'piercing', reach: 5 } },
    multi: ['claw', 'claw', 'claw', 'bite'], resist: ['mundaneps'], earthGlide: true, burrow: 20, // (SRD 5.1 "burrow 20 ft.": under the floor and up beside you, unseen -- Earth Glide leaves no mound: js/ai.js burrower, 10-01d)
    // under the floor to anyone out of its reach (js/ai.js burrower). 10-06, Griz, on the seat's call that it stays up: "no(?) unless there's good reason he wouldn't burrow, i did have that
    // coded in before we figured out show-me's such that I could see it's walk anim" -- the walk within 15 ft (10-01d) was for seeing its walk, and ?show=xorn shows it now; dug or
    // walked, its 20 ft is the same 20 ft, and under it cannot be seen or struck. And under again after its claws with the move it has left, as the bulette (js/ai.js diveAfter), RULED
    // 10-06, Griz: "from no losses to at least some losses is better gameplay 8/10 is improvement i think" (bench16 fight=xorns lvl=8 n=10: 10 won in 4.5 rounds without it, 8 in 10.5 with it)
    diveAfter: true,
    src: 'SRD 5.1 Xorn (CR 5): three claws and a bite; resists plain steel (the SRD\'s non-adamantine); content/monsters.json xorn; Earth Glide: through the rock, standing only on open ground (js/grid.js, 09-28)'
  },
  // ------------------------------------------------------------------ the bestiary from the 8-bit game's random tables (content/encounters.json), 09-27
  bandit: {
    name: 'Bandit', type: 'humanoid', sheet: 'bandit_p1', cr: '1/8', ac: 12, armor: 'leather armor', hp: 11, speed: 30, size: 1, reach: 5,
    abil: { str: 11, dex: 12, con: 12, int: 10, wis: 10, cha: 10 }, init: 1, perception: 10,
    saves: { str: 0, dex: 1, con: 1, int: 0, wis: 0, cha: 0 },
    attacks: {
      scimitar: { name: 'Scimitar', atk: 3, dice: '1d6', mod: 1, type: 'slashing', reach: 5 },
      crossbow: { name: 'Light Crossbow', atk: 3, dice: '1d8', mod: 1, type: 'piercing', range: [80, 320], ranged: true }
    },
    multi: 1, src: 'SRD 5.1 Bandit (CR 1/8); content/monsters.json bandit (the north and south roads); the Light Crossbow +3 1d8+1 80/320 (SRD 5.1, loosed when nothing is in reach: ai.js volley; 10-02 runner)'
  },
  giantfrog: {
    name: 'Giant Frog', type: 'beast', sheet: 'giantfrog_p1', cr: '1/4', ac: 11, hp: 18, speed: 30, size: 1, reach: 5, darkvision: 30,
    abil: { str: 12, dex: 13, con: 11, int: 2, wis: 10, cha: 3 }, init: 1, perception: 12, stealth: 3,
    saves: { str: 1, dex: 1, con: 0, int: -4, wis: 0, cha: -4 },
    attacks: { bite: { name: 'Bite', atk: 3, dice: '1d6', mod: 1, type: 'piercing', reach: 5, grapple: { dc: 11, max: 1, oneHeld: true } } }, // (oneHeld: SRD 5.1 'Until this grapple ends, the target is restrained, and the frog can't bite another target' -- js/monsterrules.js heldOf; 11-24, the 11-22 desk's find 5, his road fight of 11-22: the frog that held Lymen bit Vivian twice)
    multi: 1, swims: true, src: 'SRD 5.1 Giant Frog (CR 1/4): the bite grips (escape DC 11); content/monsters.json giantfrog (the Glowseep); Swallow takes a Small or smaller one only: none of the four (09-28)'
  },
  snake: {
    name: 'Poison Snake', type: 'beast', sheet: 'snake_p1', cr: '1/8', ac: 13, hp: 2, speed: 30, size: 1, reach: 5, blindsight: 10,
    abil: { str: 2, dex: 16, con: 11, int: 1, wis: 10, cha: 3 }, init: 3, perception: 10,
    saves: { str: -4, dex: 3, con: 0, int: -5, wis: 0, cha: -4 },
    attacks: { bite: { name: 'Bite', atk: 5, dice: '1d1', mod: 0, type: 'piercing', reach: 5, save: { ab: 'con', dc: 10, dice: '2d4', type: 'poison', half: true } } },
    multi: 1, swims: true, src: 'SRD 5.1 Poisonous Snake (CR 1/8); content/monsters.json snake (the Glowseep)'
  },
  axebeak: {
    name: 'Axe Beak', type: 'beast', sheet: 'axebeak_p2', cr: '1/4', ac: 11, hp: 19, speed: 50, size: 2, reach: 5,
    abil: { str: 14, dex: 12, con: 12, int: 2, wis: 10, cha: 5 }, init: 1, perception: 10,
    saves: { str: 2, dex: 1, con: 1, int: -4, wis: 0, cha: -3 },
    attacks: { beak: { name: 'Beak', atk: 4, dice: '1d8', mod: 2, type: 'slashing', reach: 5 } },
    multi: 1, src: 'SRD 5.1 Axe Beak (CR 1/4, Large); content/monsters.json axebeak (the south road, the verge)'
  },
  giantboar: {
    name: 'Giant Boar', type: 'beast', sheet: 'giantboar_p2', cr: '2', ac: 12, hp: 42, speed: 40, size: 2, reach: 5,
    abil: { str: 17, dex: 10, con: 16, int: 2, wis: 7, cha: 5 }, init: 0, perception: 8,
    saves: { str: 3, dex: 0, con: 3, int: -4, wis: -2, cha: -3 },
    attacks: { tusk: { name: 'Tusk', atk: 5, dice: '2d6', mod: 3, type: 'slashing', reach: 5 } },
    multi: 1, charge: { dice: '2d6', dc: 13 }, relentlessBeast: 10, src: 'SRD 5.1 Giant Boar (CR 2, Large); content/monsters.json giantboar; Charge (20 ft and a tusk: +2d6, STR 13 or prone) and Relentless (a blow of 10 or less that would drop it, once) (js/traits.js, 09-28)'
  },
  goblin: {
    name: 'Goblin', type: 'humanoid', sheet: 'goblin_p2', cr: '1/4', ac: 15, armor: 'leather armor', shield: true, hp: 7, speed: 30, size: 1, reach: 5, darkvision: 60,
    abil: { str: 8, dex: 14, con: 10, int: 10, wis: 8, cha: 8 }, init: 2, perception: 9,
    saves: { str: -1, dex: 2, con: 0, int: 0, wis: -1, cha: -1 },
    attacks: {
      scimitar: { name: 'Scimitar', atk: 4, dice: '1d6', mod: 2, type: 'slashing', reach: 5 },
      shortbow: { name: 'Shortbow', atk: 4, dice: '1d6', mod: 2, type: 'piercing', range: [80, 320], ranged: true }
    },
    multi: 1, nimble: true, stealth: 6, src: 'SRD 5.1 Goblin (CR 1/4); content/monsters.json goblin (the king\'s road, leg one); Nimble Escape: Disengage for the bonus action, and a step back (js/traits.js, 09-28), and the Hide for the bonus action (js/traits.js after, Stealth +6 -- SRD 5.1 Skills; 10-07, Griz: "4 yes"; its sheet\'s hide row plays: js/ui.js, battle.js hide); the Shortbow +4 1d6+2 80/320 (SRD 5.1, loosed when nothing is in reach: ai.js volley; 10-02 runner)'
  },
  bugbear: {
    name: 'Bugbear', type: 'humanoid', sheet: 'bugbear_p1', cr: '1', ac: 16, armor: 'hide armor', shield: true, hp: 27, speed: 30, size: 1, reach: 5, darkvision: 60,
    abil: { str: 15, dex: 14, con: 13, int: 8, wis: 11, cha: 9 }, init: 2, perception: 10,
    saves: { str: 2, dex: 2, con: 1, int: -1, wis: 0, cha: -1 },
    attacks: {
      morningstar: { name: 'Morningstar', atk: 4, dice: '2d8', mod: 2, type: 'piercing', reach: 5 },
      javelin: { name: 'Javelin', atk: 4, dice: '1d6', mod: 2, type: 'piercing', range: [30, 120], ranged: true, count: 2 }
    },
    multi: 1, surprise: '2d6', stealth: 6, src: 'SRD 5.1 Bugbear (CR 1; its Stealth +6 on the sheet since 11-10, for the ambush: js/postures.js; Surprise Attack by the SRD since 11-10, battle.js Battle.caught); content/monsters.json bugbear; the chief\'s sheet; the Javelin thrown +4 1d6+2 30/120 (SRD 5.1, when nothing is in reach: ai.js volley; 10-02 runner); its own look since 10-07, bugbear_p1 (his GPT sheet, tools/bugbear-sheet.py)'
  },
  ogre: {
    name: 'Ogre', type: 'giant', sheet: 'ogre_p2', cr: '2', ac: 11, armor: 'hide armor', hp: 59, speed: 40, size: 2, reach: 5, darkvision: 60,
    abil: { str: 19, dex: 8, con: 16, int: 5, wis: 7, cha: 7 }, init: -1, perception: 8,
    saves: { str: 4, dex: -1, con: 3, int: -3, wis: -2, cha: -2 },
    attacks: {
      club: { name: 'Greatclub', atk: 6, dice: '2d8', mod: 4, type: 'bludgeoning', reach: 5 },
      javelin: { name: 'Javelin', atk: 6, dice: '2d6', mod: 4, type: 'piercing', range: [30, 120], ranged: true, count: 3 }
    },
    multi: 1, src: 'SRD 5.1 Ogre (CR 2, Large); content/monsters.json ogre (the king\'s road, leg one); the Javelin thrown +6 2d6+4 30/120 (SRD 5.1, when nothing is in reach: ai.js volley; 10-02 runner)'
  },
  ettin: {
    name: 'Ettin', type: 'giant', sheet: 'ettin_p2', cr: '4', ac: 12, hp: 85, speed: 40, size: 2, reach: 5, darkvision: 60,
    abil: { str: 21, dex: 8, con: 17, int: 6, wis: 10, cha: 8 }, init: -1, perception: 14,
    saves: { str: 5, dex: -1, con: 3, int: -2, wis: 0, cha: -1 },
    attacks: { axe: { name: 'Battleaxe', atk: 7, dice: '2d8', mod: 5, type: 'slashing', reach: 5 }, star: { name: 'Morningstar', atk: 7, dice: '2d8', mod: 5, type: 'piercing', reach: 5 } },
    multi: ['axe', 'star'], twoHeads: true, src: 'SRD 5.1 Ettin (CR 4, Large): battleaxe and morningstar; content/monsters.json ettin (leg two); Two Heads (advantage on saves against being blinded, charmed, deafened, frightened, stunned or knocked out (Two Heads, SRD 5.1: js/rules.js RU.save, 10-02 runner): the charm, fright and stun it is proof against, read so) (js/traits.js, 09-28); the advantage of Two Heads on Wisdom (Perception) checks read where the Perception of a foe is rolled against: the passive score is 5 up (battle.js hide, `twoHeads`; 10-02); the `condImmune: asleep` that stood for Wakeful taken off (SRD 5.1 gives the ettin no condition immunity, so Sleep can take it now; Wakeful itself is not read; 10-02 runner)'
  },
  mouther: {
    name: 'Gibbering Mouther', type: 'aberration', sheet: 'mouther_p2', cr: '2', ac: 9, hp: 67, speed: 10, size: 1, reach: 5, darkvision: 60,
    abil: { str: 10, dex: 8, con: 16, int: 3, wis: 10, cha: 6 }, init: -1, perception: 10,
    saves: { str: 0, dex: -1, con: 3, int: -4, wis: 0, cha: -2 },
    attacks: { bites: { name: 'Bites', atk: 2, dice: '5d6', mod: 0, type: 'piercing', reach: 5, prone: 10, proneMax: 1 } }, // (Medium or smaller: STR 10 or knocked prone)
    multi: 1, gibber: { dc: 10, range: 20 }, aberrant: { dc: 10, r: 10 }, spittle: { dc: 13, range: 15, r: 5, recharge: 5 },
    // (10-06, the story-and-the-pocket-dm handoff, Griz: "SRD what you can": Gibbering was a stun on a recharge of 4-6, "read as the 8-bit game has it" -- now the SRD's, js/traits.js and
    // grimoire.js M.confusedTurn; the Spittle ai.js spit; the 8-bit's own mouther keeps its stun, its frame's)
    src: 'SRD 5.1 Gibbering Mouther (CR 2): Aberrant Ground (10 ft of doughlike difficult ground, STR 10 at a turn\'s start or no move), Gibbering (within 20 ft at a turn\'s start, WIS 10 or no reactions and a d8 for the turn), Bites (STR 10 or prone, Medium or smaller), Blinding Spittle (recharge 5-6, a point within 15 ft, DEX 13 or blinded till the end of its next turn); content/monsters.json mouther (leg two)', todo: 'one killed by the bite is not absorbed'
  },
  // the Hex card's top (events.js, Fight Night): Talmok and the visiting barbarian, both reckless; Talmok rages when first hit
  talmok: { // (his sheet since 10-30, talmok_p2: the art desk's new look whole, his five town pages and ART-123-TALMOK-COMBAT -- tools/talmok-sheet.py; the old KayKit talmok_p1 kept beside it)
    name: 'Talmok', type: 'humanoid', named: true, sheet: 'talmok_p2', cr: '2', ac: 15, hp: 35, speed: 30, size: 1, reach: 5,
    abil: { str: 16, dex: 14, con: 16, int: 9, wis: 13, cha: 11 }, init: 2, perception: 11,
    saves: { str: 5, dex: 2, con: 5, int: -1, wis: 1, cha: 0 },
    attacks: { fists: { name: 'Pit Fists', atk: 5, dice: '1d4', mod: 3, type: 'bludgeoning', reach: 5, rage: 2, prone: 13 } },
    multi: ['fists', 'fists'], reckless: true, rageOnHit: true,
    src: 'content/monsters.json talmok (the 8-bit game\'s own pit fighter): Pit Fists 1d4+3 (+2 raging; a flat 4 till 09-28h, the SRD unarmed strike: the Path of the Sand and its PIT FISTS give them the die), reckless, rages on the first hit (here: two blows a turn, as a CR 2 brawler); the fists knock prone (STR 13) -- SENSES (ours, 11-10): Stealth none, its DEX check (+2), because a pit fighter, raging in the open; passive Perception 11, because 10 + WIS +1'
  },
  // Talmok off the sand (11-19, the forge-smith seat, on Griz's "note I think we have text that says talmok fights with an axe on the road not his fists"): the game's own words --
  // content/text.json hex.intro.talmok "His greataxe is road iron; it never comes into the pit. Pit fists only."; rumors.json r-talmok "Greataxe on the road, fists in the pit." --
  // and the register's block (npcs-by-location.md §TALMOK: "Greataxe +5 (1d12+3) -- road iron, never in the pit"). The pit's sheet above keeps its fists for the Hex; this is his
  // sheet anywhere else (the Skylights, data/fights.js edifice). One swing a turn: barbarian 3 has no Extra Attack (it comes at 5: js/ladder.js). Down in the Sand as the path has it
  // (js/features.js): raging only (`proneRage`), Large or smaller (`proneMax` 2), DC 8 + 2 + STR 3 = 13. Rage on the first hit, blades and blows halved, +2 to the axe, as the pit's.
  // (his figure, 11-19: talmokroad_p2, the art desk's ART-WANTED-84 -- the greataxe in his hands standing, walking and struck, its chop his blow; tools/talmok-axe-sheet.py)
  talmokroad: {
    name: 'Talmok', type: 'humanoid', named: true, sheet: 'talmokroad_p2', cr: '2', ac: 15, hp: 35, speed: 30, size: 1, reach: 5,
    abil: { str: 16, dex: 14, con: 16, int: 9, wis: 13, cha: 11 }, init: 2, perception: 11,
    saves: { str: 5, dex: 2, con: 5, int: -1, wis: 1, cha: 0 },
    attacks: { greataxe: { name: 'Greataxe', atk: 5, dice: '1d12', mod: 3, type: 'slashing', reach: 5, rage: 2, prone: 13, proneRage: true, proneMax: 2 } },
    multi: 1, reckless: true, rageOnHit: true,
    src: 'ours: Talmok off the sand, npcs-by-location.md §TALMOK (barbarian 3: Greataxe +5 (1d12+3), road iron, never in the pit; the greataxe the SRD\'s weapon, 1d12 slashing, heavy, two-handed); content/text.json hex.intro.talmok; the Path of the Sand\'s Down in the Sand, raging (js/features.js); reckless and rage as the pit sheet talmok -- SENSES (ours, 11-10): Stealth none, its DEX check (+2), as the pit sheet; passive Perception 11, because 10 + WIS +1'
  },
  berserker: {
    name: 'Visiting Barbarian', type: 'humanoid', sheet: 'berserker_p1', cr: '2', ac: 13, armor: 'hide armor', hp: 67, speed: 30, size: 1, reach: 5,
    abil: { str: 16, dex: 12, con: 17, int: 9, wis: 11, cha: 9 }, init: 1, perception: 10,
    saves: { str: 3, dex: 1, con: 3, int: -1, wis: 0, cha: -1 },
    attacks: { greataxe: { name: 'Greataxe', atk: 5, dice: '1d12', mod: 3, type: 'slashing', reach: 5 } },
    multi: 1, reckless: true, src: 'SRD 5.1 Berserker (CR 2, Reckless); content/monsters.json berserker (the Hex card\'s visiting barbarian)'
  },
  // (on Hask's KayKit render, hask_p0 since 11-21 -- hask_p1 is his drawn town figure)
  banditcaptain: {
    name: 'Bandit Captain', type: 'humanoid', sheet: 'hask_p0', cr: '2', ac: 15, armor: 'studded leather', hp: 65, speed: 30, size: 1, reach: 5,
    abil: { str: 15, dex: 16, con: 14, int: 14, wis: 11, cha: 14 }, init: 3, perception: 10,
    saves: { str: 4, dex: 5, con: 2, int: 2, wis: 2, cha: 2 }, // (SRD 5.1 Bandit Captain: Str +4, Dex +5, Wis +2 -- 10-06, the WIS +2 was dropped)
    attacks: {
      scimitar: { name: 'Scimitar', atk: 5, dice: '1d6', mod: 3, type: 'slashing', reach: 5 },
      dagger: { name: 'Dagger', atk: 5, dice: '1d4', mod: 3, type: 'piercing', reach: 5 },
      throwndagger: { name: 'Thrown Dagger', atk: 5, dice: '1d4', mod: 3, type: 'piercing', range: [20, 60], ranged: true, count: 2 }
    },
    multi: ['scimitar', 'scimitar', 'dagger'], rangedMulti: ['throwndagger', 'throwndagger'], parry: 2, src: 'SRD 5.1 Bandit Captain (CR 2); content/monsters.json banditcaptain (in the 8-bit game only as Hask\'s pattern; Hask\'s sheet); two daggers thrown +5 1d4+3 20/60 (SRD 5.1 "or ... two ranged attacks with its daggers": `rangedMulti`, ai.js volley, when nothing is in reach; 10-02)'
  },
  grimlock: {
    name: 'Grimlock', type: 'humanoid', sheet: 'grimlock_p2', cr: '1/4', ac: 11, hp: 11, speed: 30, size: 1, reach: 5, blindsight: 30, blind: true,
    abil: { str: 16, dex: 12, con: 12, int: 9, wis: 8, cha: 6 }, init: 1, perception: 13, stealth: 3,
    saves: { str: 3, dex: 1, con: 1, int: -1, wis: -1, cha: -2 },
    attacks: { club: { name: 'Spiked Bone Club', atk: 5, dice: '1d4', mod: 3, type: 'bludgeoning', extra: '1d4', extraType: 'piercing', reach: 5 } },
    multi: 1, src: 'SRD 5.1 Grimlock (CR 1/4): blind, blindsight 30 ft (nothing past it: light.js seesBy), stone camouflage (it starts hidden); content/monsters.json grimlock (leg three)'
  },
  cube: {
    name: 'Gelatinous Cube', type: 'ooze', sheet: 'cube_p2', cr: '2', ac: 6, hp: 84, speed: 15, size: 2, reach: 5, blindsight: 60, blind: true,
    abil: { str: 14, dex: 3, con: 20, int: 1, wis: 6, cha: 1 }, init: -4, perception: 8,
    saves: { str: 2, dex: -4, con: 5, int: -5, wis: -2, cha: -5 },
    attacks: {
      pseudopod: { name: 'Pseudopod', atk: 4, dice: '3d6', mod: 0, type: 'acid', reach: 5 }
    },
    // ENGULF BY THE SRD (11-25, the seat engulf-1125, the grid's rules lane 11-22 item 2): js/engulf.js -- its action, a move up to its speed into the squares of Large or
    // smaller creatures, DC 12 DEX each (a success pushed 5 ft aside; a failure 3d6 acid and ENGULFED), 6d6 acid at the start of each of its turns, a DC 12 STR check to
    // get out, one beside it pulls one out (DC 12 STR, 3d6 acid to the puller); one Large or four Medium or smaller inside, with total cover (Ooze Cube)
    engulf: { kind: 'cube', move: true, size: 'L', room: 4, escape: 12, str: true, cover: true, ooze: true, save: { ab: 'dex', dc: 12 }, dice: '3d6', type: 'acid', start: { dice: '6d6', type: 'acid' }, pull: { dc: 12, dice: '3d6', type: 'acid' } },
    multi: 1, condImmune: ['blinded', 'charmed', 'deafened', 'exhaustion', 'frightened', 'prone', 'asleep'],
    src: 'SRD 5.1 Gelatinous Cube (CR 2, 450 XP; Large ooze, unaligned): AC 6, 84 HP (8d10 + 40), speed 15; STR 14 DEX 3 CON 20 INT 1 WIS 6 CHA 1; condition immunities blinded, charmed, deafened, exhaustion, frightened, prone (SRD 5.1; the 8-bit sheet had blinded, frightened, prone, asleep -- asleep kept; 10-02 runner); blindsight 60 ft (blind beyond); Transparent (it starts hidden: js/battle.js LURK); Ooze Cube (one inside has total cover; one that enters its space -- pushed in, js/magic.js M.push -- is engulfed, its save at disadvantage; one Large or up to four Medium or smaller inside); its one action Pseudopod (+4, 3d6 acid) or Engulf (js/engulf.js, 11-25: a move up to its speed, its own, into Large or smaller creatures\' spaces -- DC 12 DEX, pushed 5 ft aside on a success, 3d6 acid and engulfed on a failure: restrained, no air, 6d6 acid at the start of each of its turns, moving with it; out by an action and a DC 12 STR check, or pulled out by one within 5 ft, DC 12 STR and 3d6 acid to the puller). Till 11-25: content/monsters.json\'s 8-bit Engulf read as a grip and Digest a second blow'
  },
  // its art since 09-27: Griz's Grok sheet (pipeline 2, tools/crawler-sheet.py; crawler_p2), the snake stand-in retired
  crawler: {
    name: 'Crawler', type: 'monstrosity', sheet: 'crawler_p2', cr: '2', ac: 12, hp: 40, speed: 30, size: 2, reach: 5, darkvision: 60,
    abil: { str: 14, dex: 13, con: 14, int: 1, wis: 12, cha: 5 }, init: 1, perception: 13,
    saves: { str: 2, dex: 1, con: 2, int: -5, wis: 1, cha: -3 },
    attacks: {
      feelers: { name: 'Feelers', atk: 5, dice: '1d6', mod: 2, type: 'poison', reach: 10, paralyze: { dc: 13 } },
      jaws: { name: 'Mandibles', atk: 4, dice: '2d4', mod: 2, type: 'piercing', reach: 5 }
    },
    multi: ['feelers', 'jaws'],
    src: 'content/monsters.json crawler (the 8-bit game\'s own, the Warrens\' crawler -- the cradle\'s): feelers at 10 ft, CON 13 or poisoned and paralyzed (a save each turn), then the mandibles -- SENSES (ours, 11-10): Stealth none, its DEX check (+1), because a watcher by its feelers, not a hider; passive Perception 13, because Perception-proficient by its feelers: 10 + WIS +1 + 2'
  },
  // ------------------------------------------------------------------ swarms (09-27): resist blades and blows, bite for less at half their hit
  // points (halfHP), never knocked down; one creature's sheet stands for the cloud -- but the rats' own since 10-20: ratswarm_p1, the art desk's
  // ART-74, many Tiny rats in its square, a row for the Bites, a Flinch, the Scatter it dies in, and an Oil Fire it lives through (js/oil.js;
  // tools/ratswarm-sheet.py -- Griz, 10-20: "Negative, except for Rat swarm")
  ratswarm: {
    name: 'Rat Swarm', type: 'beast', sheet: 'ratswarm_p1', cr: '1/4', ac: 10, hp: 24, speed: 30, size: 1, reach: 5, darkvision: 30,
    abil: { str: 9, dex: 11, con: 9, int: 2, wis: 10, cha: 3 }, init: 0, perception: 10,
    saves: { str: -1, dex: 0, con: -1, int: -4, wis: 0, cha: -4 },
    attacks: { bites: { name: 'Bites', atk: 2, dice: '2d6', halfHP: '1d6', mod: 0, type: 'piercing', reach: 5 } },
    multi: 1, swarm: true, noProne: true, resist: ['bludgeoning', 'piercing', 'slashing'], condImmune: ['charmed', 'frightened', 'grappled', 'paralyzed', 'petrified', 'prone', 'restrained', 'stunned'],
    src: 'SRD 5.1 Swarm of Rats (CR 1/4); content/monsters.json ratswarm (the Warrens); condition immunities charmed, frightened, grappled, paralyzed, petrified, prone, restrained, stunned (SRD 5.1; the 8-bit sheet lacked charmed, petrified, stunned, 10-02 runner)', todo: 'sharing a creature\'s space is not read'
  },
  // (the bats', the insects' and the wasps' own sheets since 11-10: the art desk's SWARM-OF-BATS, -INSECTS and -WASPS, five views each, cut by
  // tools/swarm-sheet.py -- a cloud of bats over its square, a carpet of beetles, a cloud of wasps; batswarm_p1 and insectswarm_p1, one creature
  // each, kept)
  batswarm: {
    name: 'Bat Swarm', type: 'beast', sheet: 'batswarm_p2', cr: '1/4', ac: 12, hp: 22, speed: 30, fly: 30, size: 1, reach: 5, blindsight: 60,
    abil: { str: 5, dex: 15, con: 10, int: 2, wis: 12, cha: 4 }, init: 2, perception: 11,
    saves: { str: -3, dex: 2, con: 0, int: -4, wis: 1, cha: -3 },
    attacks: { bites: { name: 'Bites', atk: 4, dice: '2d4', halfHP: '1d4', mod: 0, type: 'piercing', reach: 5 } },
    multi: 1, swarm: true, noProne: true, resist: ['bludgeoning', 'piercing', 'slashing'], condImmune: ['charmed', 'frightened', 'grappled', 'paralyzed', 'petrified', 'prone', 'restrained', 'stunned'],
    src: 'SRD 5.1 Swarm of Bats (CR 1/4, fly 30 read as moving 30); content/monsters.json batswarm (the galleries); condition immunities charmed, frightened, grappled, paralyzed, petrified, prone, restrained, stunned (SRD 5.1; the 8-bit sheet lacked charmed, petrified, stunned, 10-02 runner)', todo: 'sharing a creature\'s space is not read'
  },
  insectswarm: {
    name: 'Insect Swarm', type: 'beast', sheet: 'insectswarm_p2', cr: '1/2', ac: 12, hp: 22, speed: 20, climbs: 20, size: 1, reach: 5, blindsight: 10,
    abil: { str: 3, dex: 13, con: 10, int: 1, wis: 7, cha: 1 }, init: 1, perception: 8,
    saves: { str: -4, dex: 1, con: 0, int: -5, wis: -2, cha: -5 },
    attacks: { bites: { name: 'Bites', atk: 3, dice: '4d4', halfHP: '2d4', mod: 0, type: 'piercing', reach: 5 } },
    multi: 1, swarm: true, noProne: true, resist: ['bludgeoning', 'piercing', 'slashing'], condImmune: ['charmed', 'frightened', 'grappled', 'paralyzed', 'petrified', 'prone', 'restrained', 'stunned'],
    src: 'SRD 5.1 Swarm of Insects (CR 1/2); content/monsters.json insectswarm (the Glowseep); condition immunities charmed, frightened, grappled, paralyzed, petrified, prone, restrained, stunned (SRD 5.1; the 8-bit sheet lacked charmed, petrified, stunned, 10-02 runner)', todo: 'sharing a creature\'s space is not read'
  },
  // the Swarm of Wasps (11-10, the art desk's SWARM-OF-WASPS cut on the lanes desk's assignment): the SRD 5.1 Swarm of Insects' own variant, "a walking
  // speed of 5 feet, a flying speed of 30 feet, and no climbing speed" -- the rest the Swarm of Insects' block. It flies in every fight (js/flight-ai.js),
  // its Fly row aloft; on the ground it crawls its 5 ft
  waspswarm: {
    name: 'Wasp Swarm', type: 'beast', sheet: 'waspswarm_p1', cr: '1/2', ac: 12, hp: 22, speed: 5, fly: 30, size: 1, reach: 5, blindsight: 10,
    abil: { str: 3, dex: 13, con: 10, int: 1, wis: 7, cha: 1 }, init: 1, perception: 8,
    saves: { str: -4, dex: 1, con: 0, int: -5, wis: -2, cha: -5 },
    attacks: { bites: { name: 'Bites', atk: 3, dice: '4d4', halfHP: '2d4', mod: 0, type: 'piercing', reach: 5 } },
    multi: 1, swarm: true, noProne: true, resist: ['bludgeoning', 'piercing', 'slashing'], condImmune: ['charmed', 'frightened', 'grappled', 'paralyzed', 'petrified', 'prone', 'restrained', 'stunned'],
    src: 'SRD 5.1 Swarm of Insects (CR 1/2), its Variant: Insect Swarms, Swarm of Wasps (walking 5 ft, flying 30 ft, no climb); the sheet the art desk\'s (2026-11-10, tools/swarm-sheet.py waspswarm_p1)', todo: 'sharing a creature\'s space is not read'
  },
  // THE SWARM OF SPIDERS (2026-12-08, the cutter seat cut119-1208, on the lanes desk's brief and Griz's "do the request for all of them, as well as the requests for the
  // ones not in the game" -- art-wanted 120): the SRD 5.1 Swarm of Insects' own variant, "A swarm of spiders has the following additional traits": Spider Climb, Web
  // Sense, Web Walker -- the rest the Swarm of Insects' block, played as the insect swarm is (the swarms' flags above). Its sheet tools/spiderswarm-sheet.py (the art
  // desk's SPIDERSWARM-P1-120), its `cling` row the wall face's. A Pocket DM addition, unmet in the story (his 11-15 word): IN NO FIGHT, ON NO TABLE -- the BEASTS shelf
  spiderswarm: {
    name: 'Swarm of Spiders', type: 'beast', sheet: 'spiderswarm_p1', cr: '1/2', ac: 12, hp: 22, speed: 20, climbs: 20, size: 1, reach: 5, blindsight: 10,
    abil: { str: 3, dex: 13, con: 10, int: 1, wis: 7, cha: 1 }, init: 1, perception: 8,
    saves: { str: -4, dex: 1, con: 0, int: -5, wis: -2, cha: -5 },
    attacks: { bites: { name: 'Bites', atk: 3, dice: '4d4', halfHP: '2d4', mod: 0, type: 'piercing', reach: 5 } },
    multi: 1, swarm: true, noProne: true, resist: ['bludgeoning', 'piercing', 'slashing'], condImmune: ['charmed', 'frightened', 'grappled', 'paralyzed', 'petrified', 'prone', 'restrained', 'stunned'],
    webWalker: true, webSense: true, spiderClimb: true,
    src: 'SRD 5.1 Swarm of Insects (CR 1/2, Medium swarm of Tiny beasts; AC 12 natural armor, 22 HP (5d8), speed 20, climb 20; STR 3 DEX 13 CON 10 INT 1 WIS 7 CHA 1; resists bludgeoning, piercing, slashing; immune to charmed, frightened, grappled, paralyzed, petrified, prone, restrained, stunned; blindsight 10, passive Perception 8): Bites +3, 4d4 piercing, 2d4 at half its hit points or fewer; its Variant: Insect Swarms, Swarm of Spiders -- Spider Climb (its climb speed, and no blow shakes it off a face, as the giant spider), Web Sense, Web Walker. The sheet the art desk\'s (2026-12-08, tools/spiderswarm-sheet.py spiderswarm_p1)', todo: 'sharing a creature\'s space is not read'
  },
  // the clacker (10-01): the realm's hook horror, the colony crowning the crook (TarlynsPit/wiki/the-warrens.md, the clacker cavern;
  // the landlord's fourth picture). Not an SRD creature, so the block is ours, drafted from SRD pieces at a Large monstrosity's CR 3:
  // two long hooks (reach 10), sight by echo (blindsight 60, no eyes worth the name in the dark), a hide like cobbles. Griz's sheet
  // (tools/clacker-sheet.py). At the start of each of its turns it strikes its hooks together, the clacking that is their speech (js/ai.js)
  clacker: {
    name: 'Clacker', type: 'monstrosity', sheet: 'clacker_p2', cr: '3', ac: 15, hp: 68, speed: 30, climbs: 30, size: 2, reach: 10, blindsight: 60,
    abil: { str: 18, dex: 10, con: 14, int: 6, wis: 12, cha: 6 }, init: 0, perception: 13,
    saves: { str: 4, dex: 0, con: 2, int: -2, wis: 1, cha: -2 },
    attacks: { hook: { name: 'Hook', atk: 6, dice: '1d10', mod: 4, type: 'piercing', reach: 10 } },
    multi: 2, clacks: true,
    src: 'ours (10-01, invented.json clacker): the realm\'s hook horror, a block of our own from SRD pieces (CR 3, Large); Griz\'s two Grok sheets (clacker_p2, 10-01; the GPT one retired); its climb (as the hook horror: climb 30) read as `climbs` since 10-04: any cliff on a map that lets them be climbed -- SENSES (ours, 11-10): Stealth none, its DEX check (+0), because the hook horror clacks to see: never quiet; passive Perception 13, because the hook horror Perception: 10 + WIS +1 + 2'
  }
};

// the stone giant's second look (10-04, Griz: "2 yes" -- the male sculpt beside the female, "the camp's giant one of the two looks at random"): the same SRD
// block, his sheet (tools/stonegiantm-blend.py; the spiked club in both hands). data/fights.js giant picks one of the two kinds; the Pocket DM draws either.
window.D16.FOES.stonegiantm = Object.assign({}, window.D16.FOES.stonegiant, { sheet: 'stonegiantm_p1',
  src: window.D16.FOES.stonegiant.src + '; the male look (stonegiantm_p1, 10-04): the same block' });

// the Gray Keeping's gnolls (10-15, Griz: "we need a 3rd tribe color for the gray keeping i think"; his pick, "D - the darker cloth and grayer fur.
// Wire the Gray Keeping in it."): the same SRD blocks on the seat-tribe's sheet (graykeeping_p2, tools/gnoll-sheet.py gray_cloth: dark gray cloth, grayer fur).
// The Snoot mode's Gray Keeping units send them to the grid (snoot-mode/js/data.js GRAYBAND). `seatAs`: a fight's spots for the blue one seat them
// (js/battle.js roster); the kind names start as theirs do, so whatever knows a gnoll by its kind knows these (grimoire.js M.gnoll). Off the DM's
// shelves, one of each there (js/pocketdm.js PD.OUT).
// (ON the shelves again since 11-27, Griz: "I think the gnolls vary by clan (grey keeping, etc) and should be in the shop in case DM wants matching colors" -- each
// told apart there by its `shelfTag`, js/pocketdm.js PD.shelfLabels; the matriarchs stay off)
window.D16.FOES.gnollgray = Object.assign({}, window.D16.FOES.gnoll, { sheet: 'graykeeping_p2', seatAs: 'gnoll', shelfTag: 'Gray Keeping',
  src: window.D16.FOES.gnoll.src + '; the look of the Gray Keeping (graykeeping_p2, 10-15): the same block' });
// THE WOMEN OF THE BANDS (11-15, Griz to the clock seat: "stat wise we need to add stronger female gnolls included in their group (save the harbingers)"; to the
// Snoot seat: "some of the gnolls in the groups will have better stats (female) without different graphics", "one for every 6 males"): the gnoll's own sheet and
// name, a heavier body (wiki/gnoll-hills.md: "females larger and fiercer"). The numbers are the seat's, RULED 11-15 (his "all are good"): Str 16 and Con 14 where the gnoll has
// 14 and 11, 5d8+10 (32) hit points for its 22, +5 to hit and +3 damage for +4 and +2; all else the SRD gnoll's. Sent to the grid by the Snoot's bands
// (snoot-mode/js/map.js forces: gnollfemale, gnollgrayfemale); on the DM's shelves as "Gnoll (woman)" and "Gnoll (Gray Keeping, woman)" (11-27: they had stood there unnamed, three rows reading "Gnoll (Longbow)").
(function () {
  var g = window.D16.FOES.gnoll, at = {};
  Object.keys(g.attacks).forEach(function (k) { at[k] = Object.assign({}, g.attacks[k], { atk: g.attacks[k].atk + 1, mod: g.attacks[k].mod + 1 }); });
  window.D16.FOES.gnollfemale = Object.assign({}, g, { cr: '1', hp: 32, seatAs: 'gnoll', shelfTag: 'woman', abil: Object.assign({}, g.abil, { str: 16, con: 14 }), saves: Object.assign({}, g.saves, { str: 3, con: 2 }), attacks: at,
    src: g.src + '; a woman of the band (11-15, his "stronger female gnolls"): Str 16, Con 14, 32 hp, +5 to hit and +3 damage -- ours, not the SRD' });
  window.D16.FOES.gnollgrayfemale = Object.assign({}, window.D16.FOES.gnollfemale, { sheet: 'graykeeping_p2', shelfTag: 'Gray Keeping, woman' });
})();
window.D16.FOES.gloryseekergray = Object.assign({}, window.D16.FOES.gloryseeker, { sheet: 'graykeeping_p2', seatAs: 'gloryseeker', shelfTag: 'Gray Keeping',
  src: window.D16.FOES.gloryseeker.src + '; the young blood of the Gray Keeping (graykeeping_p2, 10-15: at the size of a gnoll, one gray sheet for both): the same block' });
// the Gray Keeping's matriarch-clerics (10-16, Griz: "let's give one group a superhero matriarch and the other hero ... Give the superhero entangle?"; then
// "all 8 leans are go"): the Snoot's death-watch on the moot ground and the tribe's band (snoot-mode/js/data.js gkw, gk2) send them to the grid. The
// death-watch's women are the gnoll's SRD block (the register's "larger and fiercer" is the Snoot's tables': they defend as Armored Foot there); the Eldest
// and the band's matriarch are clerics of the Keeping by their class (js/classes.js NPC.NAMED matriarch, matriarchlama: cleric 9 and 6, OD&D Book I's
// Patriarch and Lama). Their sheet is ART-68's gnollmatriarch_p1 since it was cut (10-16, toned gray on his pick). Off the DM's shelf and the pot as the gray gnolls are
// (js/pocketdm.js PD.OUT, js/pocket.js PK.NAMED_OUT): the Snoot's own
window.D16.FOES.gnollmatriarch = Object.assign({}, window.D16.FOES.gnoll, { name: 'Matriarch', sheet: 'gnollmatriarch_p1', seatAs: 'gnoll',
  src: window.D16.FOES.gnoll.src + '; a matriarch of the Gray Keeping\'s death-watch (the Snoot mode, 10-16): the same block' });
window.D16.FOES.gnollmatriarcheldest = {
  named: true, name: 'The Eldest', type: 'humanoid', sheet: 'gnollmatriarch_p1', cr: '9', ac: 14, hp: 175, speed: 30, size: 1, reach: 5, darkvision: 60, seatAs: 'gnoll',
  abil: { str: 15, dex: 12, con: 14, int: 10, wis: 18, cha: 12 }, init: 1, perception: 14,
  saves: { str: 2, dex: 1, con: 2, int: 0, wis: 8, cha: 5 },
  attacks: { staff: { name: 'Skull-Staff', atk: 6, dice: '1d6', mod: 2, type: 'bludgeoning', reach: 5 } },
  multi: 1, build: 'matriarch',
  // a boss on the grid (10-16, Griz: "approve 3 leans above" -- her hit points up, legendary actions, Legendary Resistance; the SRD's rules, js/traits.js; 175 HP
  // tuned on the bench with her three bodyguards and eight matriarchs: the four at 8 win 25 of 40, 28% of their HP left, about two downs a fight):
  // the staff, a cantrip, and RHOLLOR'S CALL (ours: she cackles, and the death-watch within 30 ft spends its reactions to close in and strike)
  legendary: { n: 3, acts: [{ name: 'Skull-Staff', cost: 1, atk: 'weapon' }, { name: 'Sacred Flame', cost: 1, cast: 'sacredflame' }, { name: 'Rhollor\'s Call', cost: 2, call: 30 }] }, legendaryResist: 3,
  src: 'ours (invented.json #gray-keeping-matriarchs): the death-watch\'s eldest, a cleric 9 of the Keeping (js/classes.js NPC.NAMED matriarch) -- OD&D Book I\'s Patriarch of 9th, "Superhero - 1"; this block is her sheet as the class builds it (cleric 9 at the average: 66 HP, AC 14 in a chain shirt) -- SENSES (ours, 11-10): Stealth none, its DEX check (+1), because a cleric of the Keeping; passive Perception 14, because 10 + WIS +4, no Perception skill'
};
// the death-watch's bodyguards (10-16, Griz: "approve 3 leans above"): OD&D Book II's gnoll king keeps "1-4 bodyguards" who fight as trolls without the
// regeneration -- the Mane's watch keeps three (tuned: four made it 9 of 20 for the four), the SRD 5.1 Troll's numbers on her sheet, no Regeneration, her size; its
// claws read as the staff's two blows
window.D16.FOES.gnollmatriarchguard = Object.assign({}, window.D16.FOES.troll, { name: 'Matriarch of the Watch', type: 'humanoid', sheet: 'gnollmatriarch_p1', size: 1, climbs: 0, regen: 0, seatAs: 'gnoll',
  attacks: { bite: { name: 'Bite', atk: 7, dice: '1d6', mod: 4, type: 'piercing', reach: 5 }, staff: { name: 'Skull-Staff', atk: 7, dice: '2d6', mod: 4, type: 'bludgeoning', reach: 5 } },
  multi: ['bite', 'staff', 'staff'],
  src: 'OD&D Book II (a gnoll king\'s bodyguards "as Trolls" without the regeneration) on the SRD 5.1 Troll (CR 5): AC 15, 84 HP, bite and two blows; ours, invented.json #gray-keeping-matriarchs -- SENSES (ours, 11-10): Stealth none, its DEX check, because as Trolls, and the SRD Troll has no Stealth; passive Perception 12, because the SRD Troll Perception: 10 + WIS -1 + 3' });
window.D16.FOES.gnollmatriarchlama = {
  name: 'Matriarch', type: 'humanoid', sheet: 'gnollmatriarch_p1', cr: '3', ac: 14, hp: 39, speed: 30, size: 1, reach: 5, darkvision: 60, seatAs: 'gnoll',
  abil: { str: 14, dex: 12, con: 13, int: 10, wis: 16, cha: 11 }, init: 1, perception: 13,
  saves: { str: 2, dex: 1, con: 1, int: 0, wis: 6, cha: 3 },
  attacks: { staff: { name: 'Skull-Staff', atk: 5, dice: '1d6', mod: 2, type: 'bludgeoning', reach: 5 } },
  multi: 1, build: 'matriarchlama',
  src: 'ours (invented.json #gray-keeping-matriarchs): a matriarch with the Gray Keeping\'s band, a cleric 6 of the Keeping (js/classes.js NPC.NAMED matriarchlama) -- OD&D Book I\'s Lama, "Hero"; this block is her sheet as the class builds it (cleric 6 at the average: 39 HP, AC 14) -- SENSES (ours, 11-10): Stealth none, its DEX check (+1), because a cleric of the Keeping; passive Perception 13, because 10 + WIS +3, no Perception skill'
};
// the townsfolk (10-27, the monster cutter seat on Griz's "spin up a cutter for the leftovers in fresh, everything in the outbox has been sent"; his
// 10-14: "the villagers are for the edifice fight I think"): the SRD 5.1 Commoner on the art desk's three looks of the street's people, ART-09 and
// ART-52 (tools/townsfolk-sheet.py: a man, a woman, a child, idle and run in all eight facings). The Skylights' street runs on them (js/battle.js
// townsfolk, one look after another); the Pocket DM may draw any of the three.
// THE SECOND ACT'S TWO (11-04, the Inn build seat 2; the Halfway Inn lane's §10.2, RULED 11-04): Gennet Waterby, the SRD Cult Fanatic reflavored -- an apron for her leather, her
// spiritual weapon a shepherd's crook of lantern-light, her inflict wounds the lake's cold up through your boots, her command the one word the family hears the god in --
// numbers as written, built as a cleric 4 by her list (js/classes.js NPC.NAMED.gennet); she yields at half (`yields`, as Torvald does). Doran Waterby, the SRD Commoner with a
// woodaxe, who enters only when a boy is struck at and yields at half (js/secondact.js)
// THEIR OWN FIGURES (11-05, the Waterby cutter, on Griz's "We got art for the waterby inkeeps in Fresh"): the art desk's HALFWAY-INN-GENNET-COMBAT and -DORAN-COMBAT, art-wanted
// section 35, cut into gennet_p2 (tools/gennet-sheet.py: her town idle and lantern walk, cast 6 for her spells, dagger 4, flinch, fall, prone, sit) and doran_p2 (tools/doran-sheet.py:
// the axe at the ready for his idle, his town walk, the woodaxe's chop, flinch, fall, prone, sit) in all eight facings -- the path, the poison dinner's common room, every fight with them
window.D16.FOES.gennet = {
  named: true, name: 'Gennet Waterby', type: 'humanoid', sheet: 'gennet_p2', cr: '2', ac: 13, armor: 'leather armor', hp: 33, speed: 30, size: 1, reach: 5,
  abil: { str: 11, dex: 14, con: 12, int: 10, wis: 13, cha: 14 }, init: 2, perception: 11,
  saves: { str: 0, dex: 2, con: 1, int: 0, wis: 4, cha: 4 },
  attacks: { dagger: { name: 'Dagger', atk: 4, dice: '1d4', mod: 2, type: 'piercing', reach: 5 } },
  multi: ['dagger', 'dagger'], yields: true, darkDevotion: true, build: 'gennet',
  src: 'SRD 5.1 Cult Fanatic (CR 2; AC 13 leather, 33 HP, speed 30; DEX 14, WIS 13, CHA 14; Dark Devotion, advantage against charmed or frightened; Multiattack, two daggers +4, 1d4+2; a 4th-level cleric on WIS, DC 11, +3: light, sacred flame, command, inflict wounds, shield of faith, hold person, spiritual weapon), reflavored as the inn lady -- the Halfway Inn lane\'s section 10.2; the realm\'s wiki/halfway-inn-and-lake.md. The figure the art desk\'s, gennet_p2 (deep16-art-wanted.md section 35; the townsfolk woman\'s till 11-05)'
};
window.D16.FOES.doran = {
  named: true, name: 'Doran Waterby', type: 'humanoid', sheet: 'doran_p2', cr: '1/2', ac: 10, hp: 32, speed: 30, size: 1, reach: 5,
  abil: { str: 15, dex: 11, con: 14, int: 10, wis: 10, cha: 11 }, init: 0, perception: 10,
  saves: { str: 2, dex: 0, con: 2, int: 0, wis: 0, cha: 0 },
  attacks: { woodaxe: { name: 'Woodaxe', atk: 4, dice: '1d6', mod: 2, type: 'slashing', reach: 5 } },
  multi: ['woodaxe', 'woodaxe'], packTactics: true, yields: true,
  src: 'SRD 5.1 Thug (CR 1/2; 32 HP, STR 15, CON 14; Multiattack, two blows; Pack Tactics) with his woodaxe for its mace (+4, 1d6 + 2 slashing) and no leather at the table (AC 10) -- RULED 11-07, Griz: "we might have to bump her dad\'s HP, i think he got one-shotted a lot in my visual testings", then "1 yes" to the Thug; before, the SRD Commoner (CR 0; 4 HP); the module\'s "nothing left to lose that isn\'t in this yard" -- the Halfway Inn lane\'s section 10.2; he yields at half'
};
window.D16.FOES.commoner = {
  name: 'Commoner', type: 'humanoid', sheet: 'folkman_p1', cr: '0', ac: 10, hp: 4, speed: 30, size: 1, reach: 5,
  abil: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, init: 0, perception: 10,
  saves: { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 },
  attacks: { club: { name: 'Club', atk: 2, dice: '1d4', mod: 0, type: 'bludgeoning', reach: 5 } },
  multi: 1,
  src: 'SRD 5.1 Commoner (CR 0, Medium humanoid; AC 10, 4 HP, speed 30): its Club +2, 1d4 bludgeoning. Drawn unarmed and running (the art desk\'s townsfolk, idle and run only): a club swung plays its idle'
};
window.D16.FOES.commonerwoman = Object.assign({}, window.D16.FOES.commoner, { sheet: 'folkwoman_p1', shelfTag: 'woman', // (shelfTag: its row on the Pocket DM's shelf, js/pocketdm.js PD.shelfLabels -- 11-27)
  src: window.D16.FOES.commoner.src + '; the woman\'s look (folkwoman_p1, 10-27): the same block' });
// KEEN SENSES (RULED 11-07, Griz: "they bothered to put it in text, should be reflected in their perception stat or something - compare theirs to other monsters"; js/rules.js
// RU.keen): every sheet here whose SRD 5.1 block has a Keen trait, the senses it names -- hearing and smell find a hider, sight only where it sees one. The winter wolf's
// `keenSenses` (hearing and smell) reads the same. The SRD's other keen creatures (the bears, the cats, the hawks and owls, the jackal, the mastiff, the dire wolf, the hell
// hound, the weres...) have no sheet yet; the owlbear took its line 11-11, the werewolf the same day, the griffon 11-12: a new sheet of one takes its line here
(function (F) {
  var KEEN = { wolf: 'hearing and smell', worg: 'hearing and smell', mirrorwolf: 'hearing and smell', mirrorworg: 'hearing and smell', /* (the made wolf and worg keep the SRD blocks' senses, 11-13) */grimlock: 'hearing and smell', troll: 'smell', giantrat: 'smell', ratswarm: 'smell', giantbat: 'hearing', batswarm: 'hearing', owlbear: 'sight and smell', werewolf: 'hearing and smell', werewolfpriest: 'hearing and smell', griffon: 'sight', panther: 'smell' };
  Object.keys(KEEN).forEach(function (k) { if (F[k]) F[k].keen = KEEN[k]; });
})(window.D16.FOES);
window.D16.FOES.commonerchild = Object.assign({}, window.D16.FOES.commoner, { name: 'Child', size: 1,
  sheet: 'folkchild_p1', src: window.D16.FOES.commoner.src + '; the child\'s look (folkchild_p1, 10-27): the same block, the size of a Small one\'s figure on a Medium square' });
// the glamour's goblin (11-07, the desk of 11-07, on Griz's "also got some illusion goblins"): the child the wagon gives up and the barn holds, seen as a goblin
// while the illusion holds -- a child's block under a goblin's look, the child's size, in the child's own clothes, empty-handed (goblinchild_p1, the art desk's
// HALFWAY-INN-UNARMED-GOBLINS, tools/goblinchild-sheet.py); when the glamour breaks the unit becomes `commonerchild` (js/inn.js) and only the body changes
window.D16.FOES.glamourgoblin = Object.assign({}, window.D16.FOES.commonerchild, { name: 'Goblin',
  sheet: 'goblinchild_p1', src: window.D16.FOES.commonerchild.src + '; under a glamour, a goblin to the eye (goblinchild_p1, 11-07): the inn lane\'s child given up at the wagon' });
// the kept child as she is (11-12, cutter-art139, on the lanes desk's relay of Griz's "Fresh refilled"; art-wanted section 52, his "art request for girl and
// goblin"): the townsfolk's child's block in her own figure (keptchild_p1, the art desk's ART-139, tools/keptchild-sheet.py) -- ruling 42, a figure of her own; for
// her alone, in place of `commonerchild` once the glamour is seen through (js/inn.js, js/secondact.js: the inn seat's to swap)
window.D16.FOES.keptchild = Object.assign({}, window.D16.FOES.commonerchild, { name: 'Child',
  sheet: 'keptchild_p1', src: window.D16.FOES.commonerchild.src + '; the kept child\'s own look (keptchild_p1, 11-12)' });
