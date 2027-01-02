/* DEEP16 — the class NPCs (handoff-2026-09-28-npc-classes-to-six.md; Griz 09-28: "build NPC of each class out to level 6 and
   combat test them"). A sheet for any of the twelve SRD 5.1 classes at levels 1-9 (the druid to 12: NPC.MAXLVL), built by the SRD's own tables and by
   the 8-bit game's rules (js/rules.js R.CLASSES, R.ac, R.attackBonus, R.spellDC ...), then made a grid unit the way the
   heroes are (js/save.js SV.unitOf). The spells are the grid's (data/spells.js + content/spells.json); a spell not built yet
   is simply not on the list (magic.js M.list).
   RULED 09-28: "Higertha is half-orc Druid, see if other existing NPCs need classes built and human the rest of the classes";
   names "except when matching existing NPCs, generic is good" -- 'Cleric 5'. HP the SRD's fixed average (the max hit die a
   level is for the story-vital, by name: NAMED `maxhp`). Ability scores: the standard array by the class's priorities. */
'use strict';
(function () {
  var D = window.D16, DS = window.DS, R = DS.R;
  var NPC = D.npc = {};
  var ARRAY = [15, 14, 13, 12, 10, 8];

  // the SRD 5.1 races the generator knows (human by default); their numbers and the traits the grid reads
  NPC.RACES = {
    human: { name: 'Human', abil: { str: 1, dex: 1, con: 1, int: 1, wis: 1, cha: 1 } },
    halforc: { name: 'Half-orc', abil: { str: 2, con: 1 }, dv: 60, relentless: true, savage: true },
    dwarf: { name: 'Dwarf', abil: { con: 2, wis: 1 }, dv: 60, speed: 25, resist: ['poison'], poisonAdv: true, hpLevel: 1 }, // (the hill dwarf; Dwarven Resilience, SRD 5.1: resistance to poison damage AND advantage on saves against poison -- poisonAdv, js/rules.js RU.poisonAdv, 11-03)
    elf: { name: 'Elf', abil: { dex: 2, int: 1 }, dv: 60, fey: true },                                   // (the high elf: Fey Ancestry, no magic sleep)
    halfling: { name: 'Halfling', abil: { dex: 2, cha: 1 }, speed: 25, lucky: true, brave: true, nimble: true },   // (Lucky and Brave, SRD 5.1 srd/01-races.md -- 11-14, the races lane 12: rules.js RU.lucky, RU.save)
    halfelf: { name: 'Half-elf', abil: { cha: 2, con: 1, dex: 1 }, dv: 60, fey: true },
    gnome: { name: 'Gnome', abil: { int: 2, con: 1 }, dv: 60, speed: 25, gnomeCunning: true },        // (Gnome Cunning, SRD 5.1: advantage on INT, WIS and CHA saves against magic -- 11-14, rules.js RU.save)
    tiefling: { name: 'Tiefling', abil: { cha: 2, int: 1 }, dv: 60, resist: ['fire'] },
    dragonborn: { name: 'Dragonborn', abil: { str: 2, cha: 1 } }
  };

  // ------------------------------------------------------------------ the twelve, levels 1-6 (the SRD's tables; spells by level of the NPC).
  // prio: where the standard array goes. kit: the SRD starting kit's weapon, armour, shield, and a second weapon (alt: the ranged
  // one, or the melee one for a bow). sub: the SRD's one subclass and the level it comes. cantrips / known by class level (1-9; the druid's to 12).
  // spells: what the NPC knows or prepares at each level it reaches (the test vehicle's list: chosen to put every built spell
  // of its class through a fight); `always`: the domain's or the oath's, prepared and uncounted
  var C = NPC.CLASSES = {
    barbarian: { prio: ['str', 'con', 'dex', 'wis', 'cha', 'int'], kit: { weapon: 'greataxe', alt: 'handaxe' }, sub: [3, 'Path of the Berserker'], look: 'npcbarbarian_p0' },
    bard: { prio: ['cha', 'dex', 'con', 'wis', 'int', 'str'], kit: { weapon: 'rapier', armor: 'leather', alt: 'dagger' }, sub: [3, 'College of Lore'], look: 'npcbard_p0',
      cantrips: [2, 2, 2, 3, 3, 3, 3, 3, 3], known: [4, 5, 6, 7, 8, 9, 10, 11, 12],
      spells: { 0: ['viciousmockery', 'dancinglights', 'light'], 1: ['healingword', 'hideouslaughter', 'faeriefire', 'thunderwave', 'bane', 'curewounds', 'charmperson', 'animalfriendship'], 2: ['heatmetal', 'shatter', 'blindnessdeafness', 'enhanceability'], 3: ['hypnoticpattern', 'fear', 'slow'], 4: ['confusion', 'dimensiondoor', 'freedomofmovement', 'greaterinvisibility', 'polymorph'], 5: ['masscurewounds', 'greaterrestoration', 'holdmonster'], magicalSecrets: ['fireball', 'haste'] } },
    cleric: { prio: ['wis', 'con', 'str', 'cha', 'dex', 'int'], kit: { weapon: 'mace', armor: 'chainmail', shield: 'shield', alt: 'lightcrossbow' }, sub: [1, 'Life Domain'], look: 'npccleric_p0',
      cantrips: [3, 3, 3, 4, 4, 4, 4, 4, 4], prepares: 'wis',
      always: { 1: ['bless', 'curewounds'], 3: ['lesserrestoration', 'spiritualweapon'], 5: ['beaconofhope', 'revivify'], 7: ['deathward', 'guardianoffaith'], 9: ['masscurewounds'] },
      spells: { 0: ['sacredflame', 'guidance', 'light', 'resistance'], 1: ['guidingbolt', 'healingword', 'shieldoffaith', 'sanctuary', 'command', 'bane', 'inflictwounds'], 2: ['holdperson', 'aid', 'blindnessdeafness', 'wardingbond'], 3: ['spiritguardians', 'masshealingword', 'dispelmagic', 'bestowcurse', 'daylight'], 4: ['guardianoffaith', 'banishment', 'freedomofmovement', 'deathward'], 5: ['flamestrike', 'masscurewounds', 'insectplague', 'greaterrestoration', 'dispelevilandgood', 'contagion'] } },
    druid: { prio: ['wis', 'con', 'dex', 'int', 'cha', 'str'], kit: { weapon: 'quarterstaff', armor: 'leather', shield: 'shield' }, sub: [2, 'Circle of the Land'], look: 'npcdruid_p0', // (a quarterstaff, 10-01c: it is what Shillelagh needs in hand -- SRD 5.1, a club or quarterstaff; the SRD's kit lets a druid take "any simple melee weapon" for the scimitar, with the wooden shield -- and the item table counts the druid proficient in it where it did not in the scimitar or the club)
      cantrips: [2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4], prepares: 'wis', landCantrip: 'poisonspray', asiAt: [4, 8, 12], // (to twelve, 09-30: the 4th cantrip at 10, the ASI at 12)
      // the Circle of the Land's circle spells (SRD 5.1), always prepared, by druid level -- the built ones only (spider climb, meld into
      // stone, stone shape, passwall and gaseous form are OUT; wall of stone and cloudkill LATER): Higertha's mountain (invented.json
      // #higertha-druid), the generic druid's Underdark (the Pit's; the seat's call, 09-29)
      lands: { mountain: { 3: ['spikegrowth'], 5: ['lightningbolt'], 7: ['stoneskin'], 9: ['wallofstone'] }, underdark: { 3: ['web'], 5: ['stinkingcloud'], 7: ['greaterinvisibility'], 9: ['insectplague', 'cloudkill'] },
        // the SRD's other six (10-31, the leveling lane §8 item 10, on his "Go ahead and finish the thing after these"): each list whole as srd/classes/druid.md has it -- a
        // spell not built yet is simply not on it (landSpells reads D.SPELLS): Commune with Nature, Water Breathing, Water Walk, Control Water, Scrying, Silence, Create
        // Food and Water, Hallucinatory Terrain, Spider Climb, Divination, Tree Stride, Dream, Locate Creature wait
        arctic: { 3: ['holdperson', 'spikegrowth'], 5: ['sleetstorm', 'slow'], 7: ['freedomofmovement', 'icestorm'], 9: ['communewithnature', 'coneofcold'] },
        coast: { 3: ['mirrorimage', 'mistystep'], 5: ['waterbreathing', 'waterwalk'], 7: ['controlwater', 'freedomofmovement'], 9: ['conjureelemental', 'scrying'] },
        desert: { 3: ['blur', 'silence'], 5: ['createfoodandwater', 'protectionfromenergy'], 7: ['blight', 'hallucinatoryterrain'], 9: ['insectplague', 'wallofstone'] },
        forest: { 3: ['barkskin', 'spiderclimb'], 5: ['calllightning', 'plantgrowth'], 7: ['divination', 'freedomofmovement'], 9: ['communewithnature', 'treestride'] },
        grassland: { 3: ['invisibility', 'passwithouttrace'], 5: ['daylight', 'haste'], 7: ['divination', 'freedomofmovement'], 9: ['dream', 'insectplague'] },
        swamp: { 3: ['acidarrow', 'darkness'], 5: ['waterwalk', 'stinkingcloud'], 7: ['freedomofmovement', 'locatecreature'], 9: ['insectplague', 'scrying'] } },
      spells: { 0: ['produceflame', 'shillelagh', 'guidance', 'resistance', 'rootdrag'], /* (Rootdrag, ours, last: no generic druid knows a fifth cantrip -- 10-30) */ 1: ['entangle', 'faeriefire', 'healingword', 'curewounds', 'fogcloud', 'thunderwave', 'animalfriendship', 'charmperson'], 2: ['barkskin', 'moonbeam', 'flamingsphere', 'flameblade', 'heatmetal', 'spikegrowth', 'gustofwind', 'enhanceability'], 3: ['conjureanimals', 'windwall', 'calllightning', 'dispelmagic', 'protectionfromenergy', 'sleetstorm', 'daylight', 'plantgrowth'], 4: ['walloffire', 'blight', 'confusion', 'icestorm', 'freedomofmovement', 'conjurewoodlandbeings', 'polymorph', 'dominatebeast', 'giantinsect'], 5: ['wallofstone', 'insectplague', 'masscurewounds', 'greaterrestoration', 'contagion', 'antilifeshell', 'conjureelemental'], 6: ['wallofthorns', 'heal', 'sunbeam'] } },
    fighter: { prio: ['str', 'con', 'dex', 'wis', 'cha', 'int'], kit: { weapon: 'greatsword', armor: 'chainmail', alt: 'handaxe' }, style: 'gwf', sub: [3, 'Champion'], look: 'npcfighter_p0', asiAt: [4, 6, 8] },
    monk: { prio: ['dex', 'wis', 'con', 'str', 'int', 'cha'], kit: { weapon: 'shortsword', alt: 'dagger' }, sub: [3, 'Way of the Open Hand'], look: 'npcmonk_p0' },
    paladin: { prio: ['str', 'cha', 'con', 'wis', 'dex', 'int'], kit: { weapon: 'longsword', armor: 'chainmail', shield: 'shield', alt: 'handaxe' }, style: 'defense', sub: [3, 'Oath of Devotion'], look: 'npcpaladin_p0', prepares: 'cha', half: true,
      always: { 3: ['protectionfromevilandgood', 'sanctuary'], 5: ['lesserrestoration'], 9: ['beaconofhope', 'dispelmagic'] }, // (the 9th's pair, SRD 5.1 -- the grid's rules §2d, 10-08; the 8-bit holds both as grid-only spells, js/rules.js R.oathSpells)
      spells: { 1: ['bless', 'command', 'shieldoffaith', 'divinefavor', 'heroism', 'curewounds', 'calledtoaccount' /* (ours, last: no generic paladin prepares a seventh 1st -- 10-30) */], 2: ['brandingsmite', 'magicweapon', 'aid'] } },
    ranger: { prio: ['dex', 'wis', 'con', 'str', 'int', 'cha'], kit: { weapon: 'longbow', armor: 'scalemail', alt: 'shortsword' }, style: 'archery', sub: [3, 'Hunter'], look: 'npcranger_p0',
      known: [0, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7], spells: { 1: ['huntersmark', 'curewounds', 'fogcloud', 'longstrider', 'animalfriendship'], 2: ['spikegrowth', 'passwithouttrace', 'barkskin'], 3: ['conjureanimals'] } },
    rogue: { prio: ['dex', 'con', 'wis', 'int', 'cha', 'str'], kit: { weapon: 'rapier', armor: 'leather', alt: 'shortbow' }, sub: [3, 'Thief'], look: 'npcrogue_p0', expertise: ['Stealth', 'Perception'] },
    // metamagic (SRD 5.1, 3rd: two options; a third at 10, a fourth at 17): the generic sorcerer knows Quickened and Twinned; Careful and
    // Heightened are built (js/features.js) for a spec that lists them -- { cls: 'sorcerer', metamagic: ['careful', 'heightened'] }
    sorcerer: { prio: ['cha', 'con', 'dex', 'wis', 'int', 'str'], kit: { weapon: 'lightcrossbow', alt: 'dagger' }, sub: [1, 'Draconic Bloodline'], look: 'npcsorcerer_p0', ancestry: 'red', metamagic: ['quickened', 'twinned'],
      cantrips: [4, 4, 4, 5, 5, 5, 5, 5, 5], known: [2, 3, 4, 5, 6, 7, 8, 9, 10],
      spells: { 0: ['firebolt', 'rayofrost', 'shockinggrasp', 'poisonspray', 'chilltouch'], 1: ['magicmissile', 'shield', 'burninghands', 'colorspray'], 2: ['scorchingray', 'mistystep', 'mirrorimage'], 3: ['fireball', 'haste', 'counterspell', 'fly'], 4: ['icestorm', 'greaterinvisibility', 'dimensiondoor', 'blight', 'banishment', 'walloffire', 'polymorph', 'dominatebeast'], 5: ['coneofcold', 'insectplague', 'holdmonster', 'wallofstone', 'cloudkill'] } },
    // Pact Boon (SRD 5.1, 3rd): the generic warlock (NPC.spec) takes the Tome -- three cantrips from other classes' lists (`tome`, the seat's
    // pick 09-30: Fire Bolt, Sacred Flame, Vicious Mockery); a spec may say pact: 'blade' (a pact weapon: a rapier, proficient, magical) or
    // its own tome. The Chain (a familiar in imp, pseudodragon, quasit or sprite form) waits on sheets for those four: not built
    // (THE CARD'S LIST IS THE FIEND'S WARLOCK'S, 11-25: the SRD warlock's own, with the Fiend's expanded spells set in it -- Command, Burning Hands, Scorching Ray, Fireball, Fire
    // Shield, Flame Strike. Every other patron takes the SRD warlock's own and its list, never the Fiend's -- NPC.SUBS[patron].expanded, NPC.FIEND_OWN, NPC.sheet, NPC.prepInfo)
    warlock: { prio: ['cha', 'con', 'dex', 'wis', 'int', 'str'], kit: { weapon: 'lightcrossbow', armor: 'leather', alt: 'dagger' }, sub: [1, 'The Fiend'], look: 'npcwarlock_p0', pact: 'tome', tome: ['firebolt', 'sacredflame', 'viciousmockery'],
      cantrips: [2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4], known: [2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11, 12, 12], invocations: { 2: ['agonizing', 'devilsight'], 5: ['agonizing', 'devilsight', 'repelling'] }, // (10 to 14, SRD 5.1 -- 11-25: a warlock stood past 9 by name, as Pyro is a fighter at 12; the Fae King's 10th and 14th)
      spells: { 0: ['eldritchblast', 'chilltouch', 'poisonspray'], 1: ['hellishrebuke', 'expeditiousretreat', 'command', 'burninghands', 'gnawingword'], /* (Gnawing Word, ours, last: no generic warlock reaches a fifth 1st -- 10-30) */ /* (Expeditious Retreat second: fourth, the generic warlock never knew it at 1-9 -- the rules runner's find; RULED 10-01c, Griz: "yes") */ 2: ['scorchingray', 'darkness', 'mirrorimage', 'holdperson'], 3: ['fireball', 'fear', 'vampirictouch', 'counterspell', 'fly'], 4: ['blight', 'fireshield', 'dimensiondoor', 'banishment'], 5: ['flamestrike', 'holdmonster'] } },
    wizard: { prio: ['int', 'con', 'dex', 'wis', 'cha', 'str'], kit: { weapon: 'quarterstaff', armor: 'robes' }, sub: [2, 'School of Evocation'], look: 'npcwizard_p0',
      cantrips: [3, 3, 3, 4, 4, 4, 4, 4, 4], prepares: 'int',
      spells: { 0: ['firebolt', 'rayofrost', 'shockinggrasp', 'chilltouch', 'light'], 1: ['magicmissile', 'shield', 'mageArmor', 'burninghands', 'sleep', 'colorspray', 'grease', 'hideouslaughter', 'falselife', 'charmperson'], 2: ['scorchingray', 'mistystep', 'holdperson', 'web', 'shatter', 'mirrorimage', 'flamingsphere', 'acidarrow', 'blur'], 3: ['fireball', 'lightningbolt', 'haste', 'slow', 'hypnoticpattern', 'fear', 'vampirictouch', 'counterspell', 'fly'], 4: ['icestorm', 'blacktentacles', 'phantasmalkiller', 'greaterinvisibility', 'dimensiondoor', 'fireshield', 'banishment', 'confusion', 'resilientsphere', 'stoneskin', 'blight', 'walloffire', 'polymorph'], 5: ['coneofcold', 'holdmonster', 'mislead', 'wallofstone', 'cloudkill', 'conjureelemental'] } }
  };
  // the Mirror's warlocks (RULED 09-28): the pact of the Mirror's expanded list and its eye (invented.json #pact-of-the-mirror). Its 1st
  // TRIMMED to two, the SRD's patrons' count (RULED 09-28g, Griz: "Trim"): the two his words named, Glass Whisper and Command (the
  // asking); the seat's Silent Image and Hideous Laughter are off it
  // (its 4th and 5th wired 11-25 -- the beefiness check's find, "its 4th and 5th-level spells aren't wired", on Griz's "9 - yes" to the warlock's lists: Greater Invisibility and
  // Confusion at 7, Mislead and Dominate Person at 9, as invented.json has stood since 09-28. Detect Thoughts and Clairvoyance have no records on the grid (spells-srd-by-class.md:
  // OUT, OUT) and are not known in the built ones' place: NPC.SUBS below takes this list)
  NPC.MIRROR = { 1: ['glasswhisper', 'command'], 3: ['mirrorimage', 'detectthoughts'], 5: ['hypnoticpattern', 'clairvoyance'], 7: ['greaterinvisibility', 'confusion'], 9: ['mislead', 'dominateperson'] };
  // our own subclasses (RULED 09-28g, Griz, on the ones past the SRD: "Sufficiently distinct"; the past-the-SRD principle, invented.json
  // #past-the-srd): the domains' spells, always prepared (a spell not built yet is simply not cast: magic.js M.list); the features are
  // js/features.js. The Window: Tronupholen's menders (Kat's, "Cleric of trickster deity trapped in mirror"); the Vigil: Dvalgarda's,
  // the Ward of the Dormant (Torvald's; the register names no domain). The Rimeglass (Willem's) and the Path of the Sand (Talmok's) have
  // no spells of their own
  // (7th and 9th, 09-28h, Griz: "can we do the levels for the original classes up to nine" -- the seat's drafts, standing as approved:
  // the Window's Greater Invisibility and Confusion, Mislead and Hold Monster; the Vigil's Guardian of Faith and Freedom of Movement,
  // Hold Monster and Dispel Evil and Good. All eight are built on the grid)
  NPC.SUBS = {
    // the Oath of the Green Return (ours, 10-30 -- the leveling lane §8 D; leveling-srd-by-class.md 2.2): its always-prepared in Devotion's place -- Goodberry and Meld into Stone
    // are its own too and not built (js/rules.js R.oathSpells, the same list)
    'the Oath of the Green Return': { always: { 3: ['goodberry', 'longstrider'], 5: ['barkskin', 'spikegrowth'], 9: ['daylight'] } },
    // the Oath of the Ledger (ours, 2027-01-01; leveling-srd-by-class.md 7.1; js/rules.js R.OWN_OATHS, the same list)
    'the Oath of the Ledger': { always: { 3: ['heroism', 'hellishrebuke'], 5: ['wardingbond', 'spiritualweapon'], 9: ['bestowcurse', 'slow'] } },
    'the Window': { always: { 1: ['disguiseself', 'silentimage'], 3: ['blur', 'passwithouttrace'], 5: ['hypnoticpattern', 'clairvoyance'], 7: ['greaterinvisibility', 'confusion'], 9: ['mislead', 'holdmonster'] }, uses: 'handOnNeck' },
    'the Vigil': { always: { 1: ['sanctuary', 'protectionfromevilandgood'], 3: ['holdperson', 'wardingbond'], 5: ['spiritguardians', 'glyphofwarding'], 7: ['guardianoffaith', 'freedomofmovement'], 9: ['holdmonster', 'dispelevilandgood'] }, uses: 'keepersWard' },
    // the Keeping (10-16, Griz on the Gray Keeping's matriarchs: "Give the superhero entangle? There's good cleric stuff high level that didn't exist in
    // chainmail I think"; "all 8 leans are go"): Rhollor's, through the relics (TarlynsPit/wiki/gnoll-hills.md -- the god under the ground, his dead call
    // "through the female voices"). Entangle is his; the rest the seat's drafts, invented.json #the-keeping: the laugh that is the call, the hold, the
    // pack's terror, the curse, the rot, the confusion, and at 9 Book I's own Insect Plague
    'the Keeping': { always: { 1: ['entangle', 'hideouslaughter'], 3: ['holdperson', 'blindnessdeafness'], 5: ['fear', 'bestowcurse'], 7: ['blight', 'confusion'], 9: ['insectplague', 'holdmonster'] } },
    // THE PACT OF THE FAE KING (ours, a warlock's patron in the PHB Archfey's place -- 11-25, the leveling lane, Griz: "Build the pact"; his name, "lane 'Pact of the Fae King'
    // that most recent draft"; invented.json #pact-of-the-fae-king): Tronupholen's, the Trickster in the glass, cut to the SRD Fiend's weight. `expanded`: its spells added to
    // the warlock's list (SRD 5.1 Expanded Spell List), keyed by the warlock level that opens their spell level -- 1st at 1, 2nd at 3, 3rd at 5, 4th at 7, 5th at 9. A warlock
    // of the pact knows the built ones first (NPC.sheet) and the pick page offers them (NPC.prepInfo). Silent Image, Suggestion, Major Image and Seeming are not built on the
    // grid (spells-srd-by-class.md: LATER, LATER, LATER, OUT) and wait; GLAMOUR's Disguise Self is OUT there too (a changed look: social), so GLAMOUR is the sheet's and the
    // features page's, with nothing on the grid. GONE FROM SIGHT (6), HE SHOWS, NEVER SPEAKS (10) and THE PASTIME (14): js/features.js, below (NPC.sheet, NPC.unit)
    'the Pact of the Fae King': { expanded: { 1: ['silentimage', 'sleep'], 3: ['mirrorimage', 'suggestion'], 5: ['majorimage', 'hypnoticpattern'], 7: ['greaterinvisibility', 'phantasmalkiller'], 9: ['seeming', 'mislead'] } },
    // EACH PATRON ITS OWN LIST on the SRD warlock's own (11-25, the beefiness check's find -- the card's list carried the Fiend's spells into every patron's; Griz: "9 - yes"). The
    // Fiend's ten (SRD 5.1 The Fiend, Expanded Spell List; Hallow not built): `behind` -- the card's list is the Fiend's warlock's already, so its own go after the card's at each
    // level and a Fiend's warlock knows what it knew; the three the card never carried (Blindness/Deafness, Stinking Cloud, Wall of Fire) are its to learn on the level's page. The
    // Mirror's: NPC.MIRROR, above. A patron's own list known first (`behind` none) and offered first; the Fiend's never on another patron's (NPC.FIEND_OWN)
    'The Fiend': { behind: true, expanded: { 1: ['burninghands', 'command'], 3: ['blindnessdeafness', 'scorchingray'], 5: ['fireball', 'stinkingcloud'], 7: ['fireshield', 'walloffire'], 9: ['flamestrike', 'hallow'] } },
    'The Mirror': { expanded: NPC.MIRROR }
  };
  NPC.FAE = 'the Pact of the Fae King';
  // the SRD Fiend's own Expanded Spell List: no other patron's warlock learns these (SRD 5.1: the list is "added to the warlock spell list for you", the Fiend's warlock) -- off
  // its sheet's default and its level's page (11-25). Command is the Mirror's own as well (its asking, RULED 09-28): a patron's own list wins over this
  NPC.FIEND_OWN = [].concat.apply([], Object.keys(NPC.SUBS['The Fiend'].expanded).map(function (k) { return NPC.SUBS['The Fiend'].expanded[k]; }));
  function notFiend(id) { return NPC.FIEND_OWN.indexOf(id) < 0; }
  // a warlock's spells known or offered by its patron: the card's list at each level with the Fiend's own taken off for another patron, its own list first (or, the Fiend's,
  // after the card's), the built ones only. Null for a sheet with no patron's list (a class not a warlock; a warlock with none named)
  function patronSpells(cls, spells, sub, lvl) {
    var ex = cls === 'warlock' ? expandedAt(sub, lvl) : null; if (!ex) return null;
    var behind = !!NPC.SUBS[sub].behind, own = [].concat.apply([], Object.keys(ex).map(function (L) { return ex[L]; })), out = JSON.parse(JSON.stringify(spells || {}));
    Object.keys(out).forEach(function (L) { if (+L > 0 && sub !== 'The Fiend') out[L] = out[L].filter(function (id) { return notFiend(id) || own.indexOf(id) >= 0; }); });
    Object.keys(ex).forEach(function (L) { var rest = (out[L] || []).filter(function (x) { return ex[L].indexOf(x) < 0; }); out[L] = behind ? (out[L] || []).concat(ex[L].filter(function (x) { return (out[L] || []).indexOf(x) < 0; })) : ex[L].concat(rest); });
    return out;
  }
  NPC.patronSpells = patronSpells;
  // a patron's expanded spells the level has reached, the built ones only, as { spell level: [ids] }
  function expandedAt(sub, lvl) {
    var ex = NPC.SUBS[sub] && NPC.SUBS[sub].expanded, out = {}; if (!ex) return null;
    Object.keys(ex).forEach(function (k) { if (lvl < +k) return; var L = Math.ceil(+k / 2); out[L] = (out[L] || []).concat(ex[k].filter(function (id) { return !!D.SPELLS[id]; })); });
    return out;
  }
  NPC.expandedAt = expandedAt;
  // our four (09-28h, Griz: "the off SRD ones we made to 9"; "AI now, buttons later"): the tester ladder's party (js/ladder.js
  // ?ladder&party=ours), each built at the rung's level. One who is across the floor on that rung (the Wagon Yard's Willem, the
  // Card's Top's Talmok) sits it out: three of ours, not a man against himself (the seat's call; flagged)
  // the class options a made one chooses with its level (10-14, the level-up pick: "Pocket has leveling choices"), the built ones only: the spec's own fields
  // (NPC.sheet reads them), `at` the class level they come, `count` how many at a level (none: one of them). The Pocket DM's maker shows each as a tab beside
  // STYLE; its word keeps the choice (NPC.code's 10th field). The rogue's Expertise waits: the class floor keeps no skills to double
  // the SRD 5.1's dragon ancestors and their damage types (the Draconic Bloodline; 10-31)
  NPC.DRAGONS = { black: 'acid', blue: 'lightning', brass: 'fire', bronze: 'lightning', copper: 'acid', gold: 'fire', green: 'poison', red: 'fire', silver: 'cold', white: 'cold' };
  NPC.OPTIONS = {
    sorcerer: [{ key: 'metamagic', word: 'METAMAGIC', at: 3, count: function (L) { return L >= 17 ? 4 : L >= 10 ? 3 : 2; }, opts: [
      { id: 'quickened', name: 'Quickened Spell', desc: '2 points: a spell of an action cast as a bonus action' },
      { id: 'twinned', name: 'Twinned Spell', desc: 'a point a spell level: a one-target spell takes a second' },
      { id: 'careful', name: 'Careful Spell', desc: '1 point: friends in its area make the save' },
      { id: 'heightened', name: 'Heightened Spell', desc: '3 points: one target saves at disadvantage' },
      { id: 'subtle', name: 'Subtle Spell', desc: '1 point: no words, no gestures -- no Counterspell' }, // (the SRD's, 10-31; Distant and Extended wait)
      { id: 'empowered', name: 'Empowered Spell', desc: '1 point: up to CHA of its low damage dice rolled again' }] },
      // the Draconic Bloodline's dragon ancestor (SRD 5.1: the ten and their damage types -- 10-31, the leveling lane §8 item 10, on his "add the next thing in the lane as
      // well then push"): its element is Elemental Affinity's at 6 (deep16/js/features.js M.affinity reads the sheet's `ancestry`, the dragon); a sorcerer with none is red, fire, as before
      { key: 'ancestry', word: 'ANCESTOR', at: 1, sub: 'Draconic Bloodline', opts: ['black', 'blue', 'brass', 'bronze', 'copper', 'gold', 'green', 'red', 'silver', 'white'].map(function (k) {
        return { id: k, name: 'a ' + k + ' dragon', desc: NPC.DRAGONS[k] + ': Elemental Affinity at 6 adds CHA to its damage' }; }) }],
    warlock: [{ key: 'invocations', word: 'INVOCATIONS', at: 2, count: function (L) { return L >= 12 ? 6 : L >= 9 ? 5 : L >= 7 ? 4 : L >= 5 ? 3 : 2; }, opts: [
      { id: 'agonizing', name: 'Agonizing Blast', desc: 'CHA added to each Eldritch Blast beam' },
      { id: 'devilsight', name: 'Devil\'s Sight', desc: 'sees in any dark, the magical too, to 120 ft' },
      { id: 'repelling', name: 'Repelling Blast', desc: 'an Eldritch Blast beam that hits pushes 10 ft' },
      { id: 'fiendishvigor', name: 'Fiendish Vigor', desc: 'False Life at will: 1d4+4 temporary HP to start a fight' },
      // (the SRD's, 11-20, the leveling lane §8 item 10 -- Griz: "pick two of the SRD unbuilt to add tonight"; Thirsting Blade's prerequisites are read where it acts, below)
      { id: 'armorofshadows', name: 'Armor of Shadows', desc: 'Mage Armor at will: AC 13 + DEX with no armour worn' },
      { id: 'eldritchspear', name: 'Eldritch Spear', desc: 'Eldritch Blast reaches 300 ft' },
      { id: 'thirstingblade', name: 'Thirsting Blade', desc: '5th level and the Pact of the Blade: two attacks with the pact weapon' }] },
      { key: 'pact', word: 'PACT', at: 3, opts: [
        { id: 'tome', name: 'Pact of the Tome', desc: 'three cantrips: Fire Bolt, Sacred Flame, Vicious Mockery' },
        { id: 'blade', name: 'Pact of the Blade', desc: 'a pact weapon in hand: a rapier, proficient, magical' }] }],
    // the Drillyard's set plays (a fighter of ours, 10-30 -- RULED, Griz: "take leveling's leans and it can start building"; js/features.js F.drill): three known at 3,
    // five at 7; `sub` keeps the tab and the ask to that archetype
    fighter: [{ key: 'plays', word: 'PLAYS', at: 3, sub: 'the Drillyard', count: function (L) { return L >= 7 ? 5 : 3; }, opts: [
      { id: 'bind', name: 'Bind', desc: 'on a hit, the creature takes no reactions till its next turn' },
      { id: 'breakstride', name: 'Break Stride', desc: 'on a hit, its speed 10 ft less through its next turn' },
      { id: 'pinshield', name: 'Pin the Shield', desc: 'on a hit, its shield adds nothing to its AC till your next turn' },
      { id: 'callmark', name: 'Call the Mark', desc: 'a bonus action: each friend\'s first hit on one creature +2 till your next turn' },
      { id: 'holdground', name: 'Hold Ground', desc: 'the reaction: not pushed, not knocked prone' },
      // (the Ledger's three, 11-25 -- RULED, Griz: "Ledger:  Drilyard plays:  with 'spook' instead of 'cow"; any Drillyard fighter's to learn; the DC 8 + proficiency + STR)
      { id: 'takelegs', name: 'Take the Legs', desc: 'on a hit, a STR save or it falls prone (Large or smaller)' },
      { id: 'spook', name: 'Spook', desc: 'on a hit, a WIS save or it is frightened of you till the end of your next turn' },
      { id: 'strikeback', name: 'Strike Back', desc: 'the reaction: one that misses you in melee takes one weapon attack back' }] }],
    // the Hunter's Prey (SRD 5.1, the Hunter's choice at 3 -- 11-20, the leveling lane §8 item 10; js/features.js F.prey): Colossus Slayer was every Hunter's till then
    ranger: [{ key: 'prey', word: 'PREY', at: 3, sub: 'Hunter', opts: [
      { id: 'colossus', name: 'Colossus Slayer', desc: 'once a turn, a weapon hit on one already hurt deals 1d8 more' },
      { id: 'giantkiller', name: 'Giant Killer', desc: 'the reaction: an attack back at a Large or larger creature within 5 ft that swings at you' },
      { id: 'hordebreaker', name: 'Horde Breaker', desc: 'once a turn, one more attack with the same weapon at another within 5 ft of the first' }] },
      // (Defensive Tactics, the Hunter's choice at 7: built 09-30 for a spec's `hunterDefense` alone -- on the maker and the level-up ask since 11-20, Griz: "fix the found
      // not fixed please"; the key is the sheet's own field, `hunterDef`, which the maker and NPC.levelAsks read)
      { key: 'hunterDef', word: 'DEFENSE', at: 7, sub: 'Hunter', opts: [
        { id: 'horde', name: 'Escape the Horde', desc: 'opportunity attacks against you are made at disadvantage' },
        { id: 'multiattack', name: 'Multiattack Defense', desc: 'a creature that hits you meets +4 AC from you for the rest of its turn' },
        { id: 'steelwill', name: 'Steel Will', desc: 'advantage on saves against being frightened' }] }],
    druid: [{ key: 'land', word: 'LAND', at: 2, sub: 'Circle of the Land', opts: [ // (the Land's alone since the Pelt, 10-30)
      // (the Underdark is not one of the SRD 5.1's seven: RULED ours, 10-31, Griz: "I think the memetic penetration of R. A. Salvatore warrants the use of UnderDark and if a
      // session objects we can call it MantleCrust" -- invented.json #underdark-land)
      { id: 'underdark', name: 'the Underdark', desc: 'Web, Stinking Cloud, Greater Invisibility, Insect Plague' },
      { id: 'mountain', name: 'the Mountain', desc: 'Spike Growth, Lightning Bolt, Stoneskin, Wall of Stone' },
      // (the SRD's other six, 10-31: the built ones of each list -- C.druid.lands)
      { id: 'arctic', name: 'the Arctic', desc: 'Hold Person, Spike Growth, Sleet Storm, Slow, Freedom of Movement, Ice Storm, Cone of Cold' },
      { id: 'coast', name: 'the Coast', desc: 'Mirror Image, Misty Step, Freedom of Movement, Conjure Elemental' },
      { id: 'desert', name: 'the Desert', desc: 'Blur, Protection from Energy, Blight, Insect Plague, Wall of Stone' },
      { id: 'forest', name: 'the Forest', desc: 'Barkskin, Call Lightning, Plant Growth, Freedom of Movement' },
      { id: 'grassland', name: 'the Grassland', desc: 'Invisibility, Pass without Trace, Daylight, Haste, Freedom of Movement, Insect Plague' },
      { id: 'swamp', name: 'the Swamp', desc: 'Acid Arrow, Darkness, Stinking Cloud, Freedom of Movement, Insect Plague' }] }]
  };
  // the options as a word's field ('m:twinned-careful_p:blade'), and back to the spec's fields (the built ones only, each at its level)
  NPC.optWord = function (cls, sp) {
    var c = C[cls] || {};
    return (NPC.OPTIONS[cls] || []).map(function (o) {
      var v = sp[o.key]; if (v == null || (o.key === 'pact' && v === c.pact)) return '';
      return o.key.charAt(0) + ':' + (o.count ? v.join('-') : v);
    }).filter(Boolean).join('_');
  };
  NPC.optRead = function (cls, s, lvl, sp) {
    (s || '').split('_').forEach(function (t) {
      var o = (NPC.OPTIONS[cls] || []).filter(function (x) { return x.key.charAt(0) === t.charAt(0) && t.charAt(1) === ':'; })[0]; if (!o || lvl < o.at) return;
      var ids = o.opts.map(function (x) { return x.id; }), vs = t.slice(2).split('-').filter(function (x) { return ids.indexOf(x) >= 0; });
      if (o.count) { if (vs.length) sp[o.key] = vs.slice(0, o.count(lvl)); } else if (vs.length === 1) sp[o.key] = vs[0];
    });
  };
  // an archetype's own options on a story sheet (11-03, the leveling lane item 13 -- RULED 10-31, Griz, "Agreed, when main story character classes are built out": Barley asked
  // his archetype at 3 in the second game, the Drillyard among them): js/rules.js R.levelUp and R.applyPick ask them on the one pick page as their count grows -- the plays, three
  // at 3 and five at 7, the ones it knows marked and the class card's own first ones after them (NPC.sheet's) -- written on the sheet (`sheet`); R.subFill gives the class
  // card's own where none were chosen (an archetype a card's word named, or no one to ask)
  function subOpts(h) { return (NPC.OPTIONS[h.cls] || []).filter(function (op) { return op.sub && op.sub === h.subclass; }); }
  function subTook(op, cur, n) { var ids = op.opts.map(function (x) { return x.id; }), mine = (cur || []).filter(function (id) { return ids.indexOf(id) >= 0; }); return mine.concat(ids.filter(function (id) { return mine.indexOf(id) < 0; })).slice(0, n); }
  R.subAsks = function (h, L) {
    var out = [];
    subOpts(h).forEach(function (op) {
      if (L < op.at) return;
      var nN = op.count ? op.count(L) : 1, nP = L - 1 < op.at ? 0 : op.count ? op.count(L - 1) : 1, cur = h[op.key];
      if (nN <= nP && cur != null) return;
      out.push({ kind: 'option', key: op.key, word: op.word, need: nN, one: !op.count, sheet: true, took: op.count ? subTook(op, cur, nN) : (op.opts.some(function (x) { return x.id === cur; }) ? cur : op.opts[0].id),
        rows: op.opts.map(function (x) { return { id: x.id, name: x.name, desc: x.desc || '', max: 1 }; }) });
    });
    return out;
  };
  R.subFill = function (h) {
    subOpts(h).forEach(function (op) {
      if (h.lvl < op.at) return;
      var cur = h[op.key], n = op.count ? op.count(h.lvl) : 1;
      if (op.count ? !(cur && cur.length >= n) : cur == null) h[op.key] = op.count ? subTook(op, cur, n) : op.opts[0].id;
    });
  };
  NPC.OURS = ['talmok', 'willem', 'katarina', 'torvald'];
  // the tester ladder's four at L, each the grown build (09-28h, Griz: "grown builds please": no dip at a register's own level). One of
  // ours who is that rung's foe (Willem in the Wagon Yard, Talmok on the Card's Top) is swapped for an alternate (Griz: "swap in
  // alternates (your choice) rather than mirror"): Higertha, the Hex's druid, who stands at any level; then a paladin
  NPC.ALTS = ['higertha', 'paladin'];
  NPC.ours = function (L, F) {
    var there = F ? (F.foes || (D.MAPS[F.map] || {}).foes || []).map(function (f) { return f.kind; }) : [], alts = NPC.ALTS.filter(function (k) { return there.indexOf(k) < 0; });
    return NPC.OURS.map(function (k) { return there.indexOf(k) < 0 ? k + ':' + L + ':grown' : (alts.shift() || 'fighter') + ':' + L; });
  };
  function subAlways(sub, lvl) { var a = [], s = NPC.SUBS[sub]; Object.keys((s && s.always) || {}).forEach(function (k) { if (lvl >= +k) a = a.concat(s.always[k]); }); return a; }

  // ------------------------------------------------------------------ the existing NPCs the generator builds by name (the survey, 09-28).
  // Each is its register's class, level, race and list; `maxhp` for the story-vital (the players' max hit die, RULED 09-28)
  NPC.NAMED = {
    // Higertha, the druid at Mama's Pharmakaiea in the Hex (RULED 09-28: "Higertha is half-orc Druid"); the register sets no level,
    // so she stands at any. Her circle's land is the seat's draft (invented.json #higertha-druid): the mountain, the Pit's
    higertha: { name: 'Higertha', cls: 'druid', race: 'halforc', named: true, land: 'mountain' }, // (her look is the druid's own, npcdruid_p0: the half-orc in the forest robe)
    // Torvald Greyseam, cleric 5 of Dvalgarda (the-copper-egg.md, CANON 09-16f): the SRD Priest's list (RULED 09-28: the SRD stat
    // blocks' lists where the register has none) and the 8-bit's Hold Person; the register gives no domain, so none (flagged); his
    // numbers the 8-bit sheet's (content/monsters.json torvald: AC 13, a max d8+2 a level). His spirits are the Dormant's, cold
    // His domain the Vigil, Dvalgarda's (09-28g, the seat's on Griz's "Sufficiently distinct"; invented.json #the-vigil)
    // Gennet Waterby, the inn lady on the path (the Halfway Inn lane's §10.2, 11-04): the SRD Cult Fanatic's list as a cleric 4 on WIS -- her figure her own fight figure (gennet_p2, the art desk's since 11-05: 11-10, it had stayed the townsfolk woman's here), her sheet's numbers data/foes.js's
    gennet: { name: 'Gennet Waterby', named: true, cls: 'cleric', lvl: 4, race: 'human', subclass: 'Life Domain',
      abil: { str: 11, dex: 14, con: 12, int: 10, wis: 13, cha: 14 },
      equip: { weapon: 'dagger', armor: 'leather', shield: null }, noPrecast: true, look: 'gennet_p2', // (NO SHIELD, 11-21: the reader of his 11-20 record -- she "lets the lantern fall to take the Lt. Crossbow in both hands" and kept a shield's AC; the cleric's kit had lent her one, and the SRD Cult Fanatic she is built on wears leather alone, AC 13, data/foes.js) // (her bestiary record's figure: data/foes.js gennet -- on the class floor and the hex too, 11-10, Griz: "Gennet and another were still using old models")
      known: ['sacredflame', 'light', 'command', 'inflictwounds', 'shieldoffaith', 'holdperson', 'spiritualweapon'] },
    torvald: { name: 'Torvald', named: true, cls: 'cleric', lvl: 5, race: 'dwarf', subclass: 'the Vigil', // (the name for the Pocket DM; his fight's card keeps 'Dwarf Cleric')
      abil: { str: 14, dex: 10, con: 14, int: 11, wis: 16, cha: 13 },
      equip: { weapon: 'mace', armor: 'chainshirt' }, noPrecast: true, look: 'torvald_p2', // (his own figure off the story's card: the Pocket DM, the tester ladder -- the art desk's drawn one since 11-21, ART-147-COMBAT; torvald_p0 the LPC before it)
      known: ['sacredflame', 'light', 'curewounds', 'guidingbolt', 'sanctuary', 'lesserrestoration', 'spiritualweapon', 'holdperson', 'dispelmagic', 'spiritguardians'],
      // past his register's 5th (09-28h, Griz: "can we do the levels for the original classes up to nine"; the seat's picks, standing as
      // approved): the ward-keeper's -- Death Ward, Banishment, Mass Cure Wounds, Greater Restoration, Protection from Energy
      grow: { 0: ['guidance', 'resistance'], 3: ['protectionfromenergy', 'masshealingword'], 4: ['deathward', 'banishment'], 5: ['masscurewounds', 'greaterrestoration'] },
      guardianText: 'calls on the Dormant, and spirits wheel out from him, cold as a vault' },
    // Amara, warlock 5 of the Mirror (npcs-by-location.md §The Road, RE-RULED 08-29): the register's list with the ear file's fold
    // (Mirror's Gaze for Hex, Minor Illusion for Friends; the asking is Command, RULED 09-28); Agonizing Blast; Fiendish Vigor (False
    // Life at will: she walks in with it); the Mirror's eye. Charm Person and Suggestion wait on charm (LATER). Her known spells are
    // the SRD's six at the 5th (TRIMMED 09-28g, Griz: "Trim"): Command in, Gaseous Form (OUT in the game already) off her list
    amara: { name: 'Amara', named: true, cls: 'warlock', lvl: 5, race: 'human', patron: 'mirror', abil: { str: 9, dex: 14, con: 12, int: 12, wis: 11, cha: 17 },
      equip: { weapon: 'dagger', armor: 'leather' }, look: 'amara_p2', // (her own fight figure, as her bestiary record wears it -- the roster's card and its fights wore the warlock's stock figure till 11-10; no attack row: a blow plays her idle)
      known: ['eldritchblast', 'minorillusion', 'mirrorsgaze', 'command', 'darkness', 'fear', 'charmperson', 'suggestion', 'counterspell'], // (Counterspell on the ladders: 10-02, Griz, "give it to all of them on the ladders")
      invocations: ['agonizing', 'fiendishvigor'], pact: 'tome' }, // (Pact of the Tome, SRD 5.1 -- RULED 10-17, Griz: "go on those opens, good with your leans": the scholar of the glass, the patrol ladies the Blade)
    // a Dominion patrol lady (10-17, the same ruling; the Snoot lane: "yeah, but the patrol ladies only eldritch blasted"): a warlock of the Mirror at Amara's
    // numbers with the Pact of the Blade -- a longsword called to hand, fighting beside her soldiers -- and a short list of her own, not Amara's
    patrolladyw: { cls: 'warlock', lvl: 5, race: 'human', patron: 'mirror', abil: { str: 9, dex: 14, con: 12, int: 12, wis: 11, cha: 17 },
      equip: { weapon: 'dagger', armor: 'leather' }, pact: 'blade', pactForm: 'longsword',
      known: ['eldritchblast', 'chilltouch', 'poisonspray', 'hellishrebuke', 'command', 'holdperson', 'scorchingray', 'vampirictouch', 'mirrorimage'],
      invocations: ['agonizing', 'devilsight'], look: 'dmladymirror_p2' }, // (her own figure since 11-25, ART-165: art-wanted 101, her cuffs the Mirror's -- tools/dmlady-sheet.py)
    // THE SNOOT'S THREE PATROL LADIES, ONE A PATRON (2026-11-25, the seat snoot-1125 -- RULED, Griz: "1 - we need all 3 patron specific patrol ladys for the snoot, each with
    // flavored spell list"; each wagon's lady by her patron, the snoot lane 11-25 ~12:05Z: Savine's the Fiend, the Old One's the Mirror, Tronu's the Fae King). Each is
    // patrolladyw's warlock 5 -- her numbers, the Pact of the Blade's longsword, Agonizing Blast and Devil's Sight -- with her patron and a list of six from her patron's own
    // and the SRD warlock's, the built ones only, the Fiend's ten on the Fiend's alone (NPC.SUBS, NPC.FIEND_OWN). patrolladyw stays as she is (his answer: "her Scorching
    // Ray with her"). The picks are the seat's (invented.json #patrol-ladies-by-patron), his to change. Their look: art-wanted 101, ART-165, recoloured by patron (11-25 late, the
    // cutter seat cutter-1125b, tools/dmlady-sheet.py): the Dominion's crimson trim, her cuffs her patron's -- each build's `look`, each block's `sheet` (data/foes.js)
    // the Fiend's (Savine's wagon): hellfire and brimstone -- the Fiend's own Burning Hands, Command, Scorching Ray, Fireball and Stinking Cloud, and the warlock's Hellish Rebuke
    patrolladyfiendw: { cls: 'warlock', lvl: 5, race: 'human', subclass: 'The Fiend', abil: { str: 9, dex: 14, con: 12, int: 12, wis: 11, cha: 17 },
      equip: { weapon: 'dagger', armor: 'leather' }, pact: 'blade', pactForm: 'longsword',
      known: ['eldritchblast', 'chilltouch', 'poisonspray', 'hellishrebuke', 'burninghands', 'command', 'scorchingray', 'fireball', 'stinkingcloud'],
      invocations: ['agonizing', 'devilsight'], look: 'dmladyfiend_p2' },
    // the Mirror's (the Old One's wagon): the glass and the asking -- the Mirror's own Glass Whisper, Command, Mirror Image and Hypnotic Pattern, and the warlock's Hold Person
    // and Fear; none of the Fiend's
    patrolladymirrorw: { cls: 'warlock', lvl: 5, race: 'human', patron: 'mirror', abil: { str: 9, dex: 14, con: 12, int: 12, wis: 11, cha: 17 },
      equip: { weapon: 'dagger', armor: 'leather' }, pact: 'blade', pactForm: 'longsword',
      known: ['eldritchblast', 'chilltouch', 'poisonspray', 'glasswhisper', 'command', 'mirrorimage', 'holdperson', 'hypnoticpattern', 'fear'],
      invocations: ['agonizing', 'devilsight'], look: 'dmladymirror_p2' },
    // the Fae King's (Tronu's wagon): glamour, the unseen and the charm -- the pact's own Sleep, Mirror Image and Hypnotic Pattern, and the warlock's Charm Person, Invisibility
    // and Hold Person; none of the Fiend's. GLAMOUR is hers at 1 (the sheet's; nothing on the grid); GONE FROM SIGHT waits for the 6th
    patrolladyfaew: { cls: 'warlock', lvl: 5, race: 'human', patron: 'faeking', abil: { str: 9, dex: 14, con: 12, int: 12, wis: 11, cha: 17 },
      equip: { weapon: 'dagger', armor: 'leather' }, pact: 'blade', pactForm: 'longsword',
      known: ['eldritchblast', 'chilltouch', 'poisonspray', 'sleep', 'charmperson', 'mirrorimage', 'invisibility', 'holdperson', 'hypnoticpattern'],
      invocations: ['agonizing', 'devilsight'], look: 'dmladyfae_p2' },
    // the rest of a Dominion patrol (11-24, the seat dominion-1124, on Griz's "dominion wagon for the snoot with patrol lady, cleric, 2 sergeant, 4 foot and 4 dragger"):
    // his patrol page The Fare Home's two sergeants and its cleric, by the SRD (data/foes.js sergeantblade, sergeantledger, mender -- each block's `src` says what was
    // swapped). Their armour's AC is the block's (`buildAC`: the game's items have no full plate or breastplate); the kit here is what they swing and what weighs.
    // Keyed apart from the bestiary's words, as patrolladyw is, so ?npc=sergeantblade finds the block (its HP, its AC) and not a bare build
    bladesergeant: { name: 'Sergeant (the Blade)', cls: 'fighter', lvl: 3, race: 'human', subclass: 'Champion', style: 'gwf', abil: { str: 16, dex: 10, con: 14, int: 9, wis: 11, cha: 12 },
      equip: { weapon: 'greatsword', armor: 'splint', shield: null }, alt: 'handaxe', noPrecast: true, look: 'dmsergeant_p2' }, // (his own figure in each kit since 11-25, ART-163: art-wanted 99)
    // THE LEDGER A DRILLYARD 3 (2026-11-25, the seat snoot-1125 -- RULED, Griz: "Ledger:  Drilyard plays:  with 'spook' instead of 'cow"): his page's Battle Master's Trip,
    // Menacing and Riposte as the Drillyard's TAKE THE LEGS, SPOOK and STRIKE BACK (DC 13 by his STR), in the Champion's place; four openings, his page's 4d8 (the desk's lean,
    // standing for his overrule -- a hero's are two at 3rd). The Blade stays the Champion, his page
    ledgersergeant: { name: 'Sergeant (the Ledger)', cls: 'fighter', lvl: 3, race: 'human', subclass: 'the Drillyard', style: 'dueling', abil: { str: 16, dex: 10, con: 14, int: 12, wis: 12, cha: 10 },
      plays: ['takelegs', 'spook', 'strikeback'], openings: 4,
      equip: { weapon: 'longsword', armor: 'splint', shield: 'shield' }, alt: 'handaxe', noPrecast: true, look: 'dmsergeantshield_p2' },
    // the mender, cleric 3 of the Window (Katarina's domain, Tronupholen's menders): the page's list but Thaumaturgy (not in the game's spells) -- its Trickery's own
    // four are the Window's always-prepared here
    wagonmender: { name: 'Mender', cls: 'cleric', lvl: 3, race: 'human', subclass: 'the Window', abil: { str: 10, dex: 12, con: 14, int: 10, wis: 15, cha: 13 },
      equip: { weapon: 'mace', armor: 'scalemail', shield: null }, look: 'mender_p2', // (her own figure since 11-25, ART-164: art-wanted 100)
      known: ['sacredflame', 'guidance', 'bless', 'healingword', 'sanctuary', 'shieldoffaith', 'holdperson', 'spiritualweapon'] },
    // Willem Glass, wizard 5 of illusion (npcs-by-location.md §The Road): Ray of Frost (RULED 09-28), Blur for Phantasmal Force (the ear
    // file, dist-4); the illusion school is the PHB's: his tradition is our own, the Rimeglass (09-28g, the seat's on Griz's "Sufficiently
    // distinct"; invented.json #the-rimeglass). The 8-bit sheet's AC 12: no Mage Armor up
    willem: { name: 'Willem', named: true, cls: 'wizard', lvl: 5, race: 'human', subclass: 'the Rimeglass', abil: { str: 9, dex: 14, con: 12, int: 17, wis: 12, cha: 11 },
      equip: { weapon: 'quarterstaff', armor: null }, noPrecast: true, look: 'willemglass_p2', // (the art desk's figure since 11-05, tools/willem-sheet.py: on the class floor too)
      known: ['rayoffrost', 'minorillusion', 'mageArmor', 'shield', 'mirrorimage', 'invisibility', 'blur', 'hypnoticpattern'],
      // past his register's 5th (09-28h; the seat's picks): illusion with the cold in it -- Sleet Storm, Phantasmal Killer, Greater
      // Invisibility, Ice Storm, Cone of Cold, Mislead, Hold Monster; below it, Color Spray, Magic Missile, Sleep; Chill Touch, Shocking Grasp
      grow: { 0: ['chilltouch', 'shockinggrasp'], 1: ['colorspray', 'magicmissile', 'sleep'], 2: ['holdperson'], 3: ['sleetstorm', 'fear', 'slow', 'counterspell'], 4: ['phantasmalkiller', 'greaterinvisibility', 'icestorm'], 5: ['coneofcold', 'mislead', 'holdmonster'] } },
    // Talmok, barbarian 3, Bloodsnout's champion at the Hex (the-hex.md, RULED 09-01): the register's block (npcs-by-location.md §TALMOK:
    // pit fists, rages on first blood, wrestles to the sand) and its Totem Warrior (Bear), the PHB's -- his path is our own, the Path of
    // the Sand (09-28g; invented.json #path-of-the-sand), and its 3rd-level features are what his block already did. The register gives
    // no race: human, the generator's. The ladder's card keeps his bestiary sheet (data/foes.js talmok); this is the Pocket DM's
    talmok: { name: 'Talmok', cls: 'barbarian', lvl: 3, race: 'human', subclass: 'Path of the Sand', named: true, look: 'talmokroad_p2', // (10-30: the art desk's new look, tools/talmok-sheet.py; 11-19, the greataxe's rows, ART-WANTED-84: talmokroad_p2, tools/talmok-axe-sheet.py)
      abil: { str: 16, dex: 14, con: 16, int: 9, wis: 13, cha: 11 }, equip: { weapon: 'greataxe', armor: null }, alt: null, hp: 35 }, // (no handaxes to throw) (the greataxe since 11-19: the Pocket DM is not the pit -- Griz, "he'd be axe-wielding in pocket DM fights (if preventing doubles means one version)"; the register's "Greataxe +5 (1d12+3) -- road iron, never in the pit"; the Hex's bouts are data/foes.js talmok, its fists)
    // Katarina, the mender (serial-castegut/BIBLE.md: a cleric of Tronupholen, the Fey in the Mirror, CANON 08-06). RULED 09-28g (Griz):
    // "Kat supposed to be Cleric of trickster deity trapped in mirror" -- her domain is our own, the Window (invented.json #the-window).
    // Her level is unruled in the register (cleric 2 or 3, BIBLE 08-27), so she stands at any, as Higertha does; human, generic numbers
    // RULED 09-28h (Griz): "at campaign start she's just hit 3" -- her register's level is 3
    // the Gray Keeping's matriarch-clerics (10-16, the Snoot's death-watch and its band -- snoot-mode/js/data.js gkw, gk2): OD&D Book I keys a cleric's
    // fighting to CHAINMAIL's -- a Lama (6th) "Hero", a Patriarch of 9th "Superhero - 1" -- so the Eldest is cleric 9, the band's matriarch cleric 6, both of
    // the Keeping. The register gives no numbers (gnoll-hills.md: "larger and fiercer", "the greyest, longest-lived"): the seat's drafts, a gnoll's body
    // at a priest's wisdom; the skull-staff a quarterstaff, hide and mail a chain shirt (ART-68's look). deep16/data/foes.js gnollmatriarcheldest, -lama
    matriarch: { name: 'The Eldest', named: true, cls: 'cleric', lvl: 9, race: 'human', subclass: 'the Keeping', abil: { str: 15, dex: 12, con: 14, int: 10, wis: 18, cha: 12 },
      equip: { weapon: 'quarterstaff', armor: 'chainshirt' }, look: 'gnollmatriarch_p1' },
    matriarchlama: { name: 'Matriarch', named: true, cls: 'cleric', lvl: 6, race: 'human', subclass: 'the Keeping', abil: { str: 14, dex: 12, con: 13, int: 10, wis: 16, cha: 11 },
      equip: { weapon: 'quarterstaff', armor: 'chainshirt' }, look: 'gnollmatriarch_p1' },
    katarina: { name: 'Katarina', cls: 'cleric', lvl: 3, race: 'human', subclass: 'the Window', named: true, look: 'katarina_p2', // (her own fight figure since 11-11: the art desk's KATARINA-COMBAT-FULL-SHEETS, tools/katarina-sheet.py
      equip: { weapon: 'mace', armor: 'leather', shield: 'shield' } },                                                  // -- all five views, SW W NW mirrored; the Mace Up for both casts, on his word; her town walk every facing. Before: 11-11 morning SE alone with mirror casts; 11-10 her town figure katarina_p1)
    // Ingrith Scalebeam, cleric 4 (deepholm-and-the-edifice.md, CANON 09-26b). RULED 09-28g (Griz: "Yes, she's meant to be Cleric"):
    // her 8-bit sheet is a cleric's now (content/heroes.json: the d8's average HP, slots 4/3, the drafted list and the Life Domain's
    // Spiritual Weapon), so the grid reads her as it reads the heroes; the overlay stays only for a sheet still a fighter's
    // Pyronimus, King of Solskaft (content/heroes.json pyro; RULED 09-30, Griz: "Gonna have to Pyro NPC up to 12, he's key"): fighter 12,
    // the Champion, two maces -- the plain one and the Mace of Disruption -- by Two-Weapon Fighting and, at 10, our Hammer and Tongs
    // (invented.json #hammer-and-tongs); +3 dwarven plate and the King's Mantle (RULED 09-30b). His turn is his own (js/pyro.js): on the
    // Pocket DM (?npc=pyro) and as a foe he fights at full. Past the class's 9 by name only (maxLvl: 09-30, "past 9 for special NPCs")
    pyro: { name: 'Pyro', named: true, cls: 'fighter', lvl: 12, maxLvl: 12, race: 'dwarf', subclass: 'Champion', look: 'pyro_p2', script: 'measure', /* (11-12, cutter-pyro: his own fight sheet, the art desk's ART-141 combat and twin strike, tools/pyro-fight-sheet.py -- pyro_p0 before; standing for his overrule) */
      abil: { str: 20, dex: 14, con: 16, int: 11, wis: 13, cha: 15 }, hp: 112, noPrecast: true, style: 'twf', feats: ['symmetric'], // (11-12, RULED: Symmetric Fighting and the Two-Weapon Fighting style -- his ordinary turn two Twin Strikes, js/pyro.js twinTurn)
      equip: { weapon: 'mace', offhand: 'macedisruption', armor: 'kingsplate', shield: null, cloak: 'kingsmantle' } },
    // GreyFang (TarlynsPit/wiki/greyfang.md: the wolf-headed Lupine of the Gemorax fragment, a survivor of Rhollor's people from the Orc War, who runs the
    // fighting pit dug at the bunker-converted building and the Promenade's errands -- Griz, 10-08). A ranger of our own way, the Grey Road (Griz, 10-08: "If we
    // do not already have a subclass option for folks to choose, please invent one based on this fellow"), at 11 by name as Pyro is at 12 (his sheets carry
    // the volley and the whirlwind). Lupine (invented.json #greyfang): darkvision and keen hearing and smell, kept on his record, not a race in the maker's
    // list (the races are their own lane). The numbers are the seat's draft (STR 12, DEX 18, CON 14, INT 10, WIS 16, CHA 10; the SRD's average HP)
    greyfang: { name: 'GreyFang', named: true, cls: 'ranger', lvl: 11, maxLvl: 11, race: 'human', lupine: true, subclass: 'the Grey Road', look: 'greyfang_p1',
      abil: { str: 12, dex: 18, con: 14, int: 10, wis: 16, cha: 10 }, equip: { weapon: 'greyfangbow', armor: 'leather' }, alt: 'shortsword', style: 'archery' }, // (his bow, the fight's reward: content/items.json greyfangbow -- Griz, 10-08: "Yes, have it equipped for the little benches")
    // the elder mage (11-07, the desk of 11-07, on Griz's "can we squeeze him as a lvl whatever wizard with +10 resistances on the roster onto live (with a ring of flying and
    // displacer cloak) onto live to play with til tuesday"): the art desk's little old mage (DEEP16-ELDER-MAGE-SOURCES and -FLIGHT, tools/eldermage-sheet.py), the DM's figure
    // on his map (the runes plan, cloud-notes/pocket-dm-runes-look-2026-11-07.md) and a tester's wizard on the DM's roster. The desk's calls, standing for his overrule: wizard 12
    // (the DM table's cap), a gnome (Small, the SRD's; the art draws him a child's height), the School of Evocation, +10 to every save for his "+10 resistances" -- not the SRD's
    eldermage: { name: 'The Elder Mage', named: true, cls: 'wizard', lvl: 12, maxLvl: 12, race: 'gnome', subclass: 'School of Evocation', look: 'eldermage_p1', saveAll: 10,
      abil: { str: 8, dex: 14, con: 14, int: 20, wis: 13, cha: 10 }, equip: { weapon: 'quarterstaff', ring: 'ringofflying', cloak: 'cloakdisplacement' } },
    // General Grimlock Grim (11-10, RULED, Griz to the longbow cutter: "Let's make him a 5th level abjurationist (5th level wizard with only abjuration spells, +1 slot per level)
    // with a claw/claw/bite and whatever enhanced senses the grimlock get - start half-elf then give a grimlock twist"; the story build's item M, his block). Ours: "the
    // Abjurationist" (the SRD's one wizard school is Evocation) -- abjuration spells only, one more slot at each spell level for it (`specialist`: his "+1 slot per level for only
    // taking from one school", his lean for specialist NPCs), no cantrips (the SRD wizard has no abjuration cantrip: "Boss fight, lack of cantrips doesn't hurt"). A half-elf
    // (darkvision 60, Fey Ancestry) with the grimlock's senses (`grimlock`: blindsight 30 ft, keen hearing and smell; Stone Camouflage kept on his record). His scores: the SRD
    // grimlock's (STR 16 DEX 12 CON 12 INT 9 WIS 8 CHA 6) with the half-elf's +2 CHA, +1 CON, +1 DEX as his first, raised as a wizard levels (`asis`: +2 INT at 4) -- "compare
    // 'the array' a made half-elf gets versus grimlock stats and give him stat bonuses at appropriate levels as if he leveled up as a grimlock wizard" (a made half-elf wizard 5
    // stands STR 8 DEX 14 CON 15 INT 17 WIS 12 CHA 12). Claw, claw, bite one action (`combo`, STR and his proficiency); two actions a turn (`twoActions`: "can double
    // claw/claw/bite or do one combo and one spell (not casting two spells with the two actions)" -- js/tactics.js TX.turn); "we'll not mess with legendary yet". The
    // General's Grimoire (Tiny Hut, the two Scourges) he carries, never learned: the story build's reward. The max hit die a level, a boss (the seat's call)
    generalgrim: { name: 'General Grimlock Grim', named: true, cls: 'wizard', lvl: 7, maxLvl: 9, race: 'halfelf', subclass: 'the Abjurationist', look: 'generalgrim_p1',
      abil: { str: 16, dex: 13, con: 13, int: 9, wis: 8, cha: 8 }, asis: true, maxhp: true, specialist: 'abjuration',
      known: ['mageArmor', 'shield', 'protectionfromevilandgood', 'dispelmagic', 'counterspell', 'protectionfromenergy', 'deathhandsscourge'], // (Garland's own out of his Grimoire, the one not abjuration: 12-23, Griz, "Garlands and back to beholda after bite attack, heals from Garlands necro hand" -- js/generalcut.js)
      equip: { weapon: null, armor: null }, alt: null, grimlock: true, twoActions: true, counterMin: 3, // (counterMin: his Counterspell kept for a spell of 3rd or higher -- 12-23, Griz: "Yes to ... counterspell v lvl 3")
      naturals: { claw: { name: 'Claw', dice: '1d6', type: 'slashing' }, bite: { name: 'Bite', dice: '1d8', type: 'piercing' } }, combo: ['claw', 'claw', 'bite'] },
    ingrith: { overlay: true, name: 'Ingrith', named: true, look: 'ingrith_p2' /* (12-03, art-wanted 112: her own drawn fight figure, the art desk's INGRITH-P2, tools/ingrith-fight-sheet.py; ingrith_p0, the LPC composite, retires) */, cls: 'cleric', lvl: 4, slots: [4, 3], subclass: 'Life Domain', race: 'dwarf', abil: { str: 12, dex: 10, con: 14, int: 13, wis: 16, cha: 13 },
      equip: { weapon: 'mace', armor: 'chainmail', shield: 'shield' }, hp: 31,
      known: ['sacredflame', 'guidance', 'curewounds', 'healingword', 'bless', 'shieldoffaith', 'aid', 'lesserrestoration', 'spiritualweapon'] }
  };

  // spells known or prepared at a level: the class's list to the highest slot it has, as many as it may know (or prepare),
  // each level's first; always-prepared ones on top
  // a land's circle spells the level has reached, of those the grid casts (the Circle of the Land, 09-29)
  function landSpells(c, lvl, land) {
    var out = [], L = land && c.lands && c.lands[land];
    if (L) Object.keys(L).forEach(function (k) { if (lvl >= +k) out = out.concat(L[k].filter(function (id) { return !!D.SPELLS[id]; })); });
    return out;
  }
  function spellsFor(c, cls, lvl, abil, sub, land) {
    var h0 = { cls: cls, lvl: lvl }, slots = R.slotsFor(h0), top = 0;
    slots.forEach(function (n, i) { if (n > 0) top = i + 1; });
    var sp = c.spells || {}, out = [], cantrips = [];
    var nc = c.cantrips ? c.cantrips[lvl - 1] : 0;
    (sp[0] || []).slice(0, nc).forEach(function (id) { cantrips.push(id); });
    if (cls === 'druid' && lvl >= 2 && c.landCantrip && land) cantrips.push(c.landCantrip); // (the Land's bonus cantrip)
    var pool = [];
    for (var L = 1; L <= top; L++) (sp[L] || []).forEach(function (id) { pool.push(id); });
    if (cls === 'bard' && lvl >= 6 && sp.magicalSecrets) sp.magicalSecrets.forEach(function (id) { pool.push(id); }); // (Additional Magical Secrets, Lore 6)
    var n = c.known ? c.known[lvl - 1] : c.prepares ? Math.max(1, DS.mod(abil[c.prepares]) + (c.half ? Math.floor(lvl / 2) : lvl)) : 0;
    if (c.half && lvl < 2) n = 0;
    // the highest levels first, then down, so a caster of 5 carries its 3rds (the build's own habit: R.prepDefault)
    var byLv = {}; pool.forEach(function (id) { var L2 = 0; for (var k = 1; k <= 9; k++) if ((sp[k] || []).indexOf(id) >= 0) L2 = k; if (!L2) L2 = 3; (byLv[L2] = byLv[L2] || []).push(id); });
    var take = [], rounds = 0;
    while (take.length < n && rounds < 20) { for (var L3 = top; L3 >= 1 && take.length < n; L3--) { var q = byLv[L3] || []; var nx = q.filter(function (id) { return take.indexOf(id) < 0; })[0]; if (nx) take.push(nx); } rounds++; if (!pool.some(function (id) { return take.indexOf(id) < 0; })) break; }
    var always = landSpells(c, lvl, land);
    Object.keys(c.always || {}).forEach(function (k) { if (lvl >= +k) always = always.concat(c.always[k]); });
    out = cantrips.concat(always, take);
    return out.filter(function (id, i) { return out.indexOf(id) === i; });
  }
  // a named one built away from its register's level (09-28h: the Pocket DM's talmok:7, the tester ladder): the register's own list
  // kept where the slots reach (cut from the lowest when the level prepares fewer), then its `grow` (the seat's picks past the
  // register, the highest level first), then the class's list, to the count the level knows or prepares; the cantrips the same
  // way. The domain's always-prepared on top, uncounted
  function awayList(c, cls, lvl, abil, own, grow, land) {
    var slots = R.slotsFor({ cls: cls, lvl: lvl }), top = 0;
    slots.forEach(function (n, i) { if (n > 0) top = i + 1; });
    var lv = function (id) { var s = DS.DATA.spells[id] || (D.EXTRA_SPELLS || {})[id]; return s ? s.level || 0 : -1; };
    var sp = c.spells || {}, g = grow || {}, uniq = function (id, i, a) { return a.indexOf(id) === i; };
    var nc = c.cantrips ? c.cantrips[lvl - 1] : 0;
    var n = c.known ? c.known[lvl - 1] : c.prepares ? Math.max(1, DS.mod(abil[c.prepares]) + (c.half ? Math.floor(lvl / 2) : lvl)) : 0;
    var always = landSpells(c, lvl, land);
    Object.keys(c.always || {}).forEach(function (k) { if (lvl >= +k) always = always.concat(c.always[k]); });
    // (one of the register's the game has no record of -- Willem's Minor Illusion -- counts as a cantrip known)
    var ownC = own.filter(function (id) { return lv(id) === 0; }), ownX = own.filter(function (id) { return lv(id) < 0; });
    var cantrips = ownC.concat(g[0] || [], sp[0] || []).filter(uniq).slice(0, Math.max(nc - ownX.length, ownC.length));
    var take = own.filter(function (id) { var L = lv(id); return L >= 1 && L <= top && always.indexOf(id) < 0; });
    if (take.length > n) take = take.slice().sort(function (a, b) { return lv(b) - lv(a); }).slice(0, n);
    var more = function (id) { if (take.length < n && take.indexOf(id) < 0 && always.indexOf(id) < 0) take.push(id); };
    for (var L = top; L >= 1; L--) (g[L] || []).forEach(more);
    // the class's list, a level at a time from the top, round and round (spellsFor's habit)
    for (var r = 0; r < 20 && take.length < n; r++) {
      var got = 0;
      for (var L2 = top; L2 >= 1 && take.length < n; L2--) { var nx = (sp[L2] || []).filter(function (id) { return take.indexOf(id) < 0 && always.indexOf(id) < 0; })[0]; if (nx) { take.push(nx); got++; } }
      if (!got) break;
    }
    // (one the game has no record of stays listed, as the register has it: M.list leaves it off the ring)
    return cantrips.concat(always, take, ownX).filter(uniq);
  }

  // ------------------------------------------------------------------ the sheet (the 8-bit game's shape: js/rules.js reads it)
  // spec: { cls, lvl, race, name, named, spells (a list over the class's), maxhp (true: a max hit die a level), land, patron }
  NPC.sheet = function (spec) {
    var cls = spec.cls, c = C[cls], RC = R.CLASSES[cls], lvl = Math.max(1, Math.min(NPC.maxLvl(cls, spec), spec.lvl || 1));
    if (!c || !RC) throw new Error('DEEP16: no class ' + cls);
    var pkd = pickedOver(spec, lvl); if (pkd) spec = Object.assign({}, spec, pkd.fields); // (a card's level choices past the increase, 10-17: pickedOver below)
    var race = NPC.RACES[spec.race || 'human'] || NPC.RACES.human;
    var abil = {};
    c.prio.forEach(function (k, i) { abil[k] = ARRAY[i]; });
    Object.keys(race.abil).forEach(function (k) { abil[k] += race.abil[k]; });
    if (spec.abil) abil = JSON.parse(JSON.stringify(spec.abil)); // (a named one's register numbers, as they stand)
    // Ability Score Improvements (4, 8; the fighter's 6 too): +2 to the first ability not yet at 20, split over the next if need be.
    // A named one's register numbers stand at its register's level; built past it (spec.away: that level), the ones after it come
    // on top (09-28h: Talmok's STR 16 is 18 at 4 and 20 at 8)
    // (spec.asis: the Pocket DM's own character -- the scores typed in are its level-1 numbers, and the ASIs come with the level, 10-02)
    // (the player's own at a level -- spec.picks[at].asi, the Pocket DM's maker and its cards, 10-14 -- in place of the class's first; each level's increase
    // kept on the sheet, h.asiAt, for the pick page's default)
    var asiAt = {}, featsW = [];
    (spec.abil ? (spec.away ? (c.asiAt || [4, 8]).filter(function (at) { return at > spec.away; }) : spec.asis ? (c.asiAt || [4, 8]) : []) : c.asiAt || [4, 8]).forEach(function (at) {
      if (lvl < at) return;
      var mine = spec.picks && spec.picks[at] && spec.picks[at].asi, got = {};
      // (the prerequisite read with the style the sheet will have: Symmetric Fighting wants Two-Weapon Fighting since 11-03 night, his word)
      if (mine && mine.feat) { if (R.FEATS && R.FEATS[mine.feat] && featsW.indexOf(mine.feat) < 0 && !(R.featWant && R.featWant({ cls: cls, lvl: lvl, abil: abil, subclass: sub, style: spec.style && (R.STYLE_FOR[cls] || []).indexOf(spec.style) >= 0 ? spec.style : c.style || null }, R.FEATS[mine.feat]))) { featsW.push(mine.feat); got.feat = mine.feat; } } // (its prerequisite read as the pick reads it: a card's word cannot give what the pick would not -- the leveling lane item 17, 10-30) // (a feat in place of the increase -- js/rules.js R.FEATS, 10-15)
      else if (mine) Object.keys(mine).forEach(function (k) { if (abil[k] == null) return; var g = Math.max(0, Math.min(20 - abil[k], mine[k])); if (g > 0) { abil[k] += g; got[k] = g; } });
      else { var left = 2; c.prio.forEach(function (k) { var room = 20 - abil[k], g = Math.min(room, left); if (g > 0) { abil[k] += g; left -= g; got[k] = g; } }); }
      asiAt[at] = got;
    });
    var con = DS.mod(abil.con), hd = RC.hd;
    var hp = spec.maxhp ? lvl * Math.max(1, hd + con) : hd + con + (lvl - 1) * (hd / 2 + 1 + con);
    hp += (race.hpLevel || 0) * lvl;
    var sub = c.sub && lvl >= c.sub[0] ? c.sub[1] : null;
    if ('subclass' in spec) sub = spec.subclass;
    if (cls === 'warlock' && spec.patron === 'mirror') sub = 'The Mirror';
    if (cls === 'warlock' && spec.patron === 'faeking') sub = NPC.FAE; // (a named one of the Fae King's -- Tronu's ladies, when the wagons' patrons are built: 11-25)
    if (pkd && pkd.fields.subclass != null) sub = pkd.fields.subclass; // (one chosen on the card's EDIT stands over the register's, Amara's patron too)
    if (sub === 'Draconic Bloodline') hp += lvl; // Draconic Resilience: +1 HP a level
    if (spec.hp && !spec.away) hp = spec.hp; // (a named one's sheet: its register's number; away from its level, the SRD's average)
    var h = {
      id: spec.id || ('npc-' + cls + lvl), name: spec.name || (RC.name + ' ' + lvl), cls: cls, lvl: lvl, xp: R.XP_LEVEL[lvl],
      base: JSON.parse(JSON.stringify(abil)), abil: abil, maxhp: hp, hp: hp,
      equip: Object.assign({ weapon: c.kit.weapon, armor: c.kit.armor || null, shield: c.kit.shield || null, ring: null, cloak: null }, spec.equip || {}),
      known: [], feats: {}, conds: {}, subclass: sub, saveProf: RC.saves.slice(), style: spec.style && (R.STYLE_FOR[cls] || []).indexOf(spec.style) >= 0 ? spec.style : c.style || null, // (the Pocket DM's maker picks one, 10-06; R.style gives none before the class's level)
      skills: {}, expertise: [], race: spec.race || 'human', npc: true, alt: 'alt' in spec ? spec.alt : (c.kit.alt || null),
      ancestry: sub === 'Draconic Bloodline' ? (NPC.DRAGONS[spec.ancestry] ? spec.ancestry : c.ancestry || 'red') : null, // (the dragon ancestor, 10-31: its element NPC.DRAGONS's -- M.affinity; the level page reads it by the option's key)
      land: sub === 'the Circle of the Pelt' ? null : spec.land || (cls === 'druid' ? 'underdark' : null), // (a druid of the Pelt, ours, has no land: no circle spells, no land's cantrip, no Land's Stride -- 10-30) // (a druid's circle land: the generic druid's is the Pit's Underdark, 09-29)
      lupine: !!spec.lupine, // (GreyFang's people, 10-08: NPC.unit gives the senses)
      saveAll: spec.saveAll || 0, // (the elder mage's +10 to every save, 11-07 -- js/rules.js R.saveBonus; his "+10 resistances", read as saves)
      asiAt: asiAt, // (each level's ability increase as it was taken: the Pocket DM's pick page marks it, 10-14)
      featIds: featsW.length || spec.feats ? featsW.concat((spec.feats || []).filter(function (f) { return featsW.indexOf(f) < 0; })) : undefined, // (the feats a word's picks took: R.hasFeat, 10-15) (spec.feats: a named one's own -- Pyro's Symmetric Fighting, 11-12)
      script: spec.script || null, // (a named one's own turn: js/pyro.js)
      grimlock: !!spec.grimlock, twoActions: !!spec.twoActions, counterMin: spec.counterMin || 0, naturals: spec.naturals || null, combo: spec.combo || null // (the General's, 11-10: NPC.unit reads them)
    };
    // a druid in a word's metal armour (one made or won before 10-21's ruling: R.canEquip) wears its kit's instead -- the Pocket DM puts the metal one in the pack (PK.druidMetal)
    if (cls === 'druid' && h.equip.armor && !R.canEquip(h, DS.DATA.items[h.equip.armor])) h.equip.armor = c.kit.armor || null;
    // a cleric of another domain than Life in heavy armour (the kit's chain mail, or a word's made before 11-25) wears scale mail, the SRD cleric's kit without the proficiency --
    // "(a) scale mail, (b) leather armor, or (c) chain mail (if proficient)" (R.armorTypes; his "9 - yes", the lanes desk's beefiness check)
    if (cls === 'cleric' && h.equip.armor && !R.canEquip(h, DS.DATA.items[h.equip.armor])) h.equip.armor = 'scalemail';
    if (spec.loot) NPC.wear(h, spec.loot); // (the Pocket DM's winnings: `+item` on the word, worn where the class may -- 10-02)
    // skills the grid reads (Stealth, Perception): written at the level-1 proficiency, as the 8-bit sheets are (R.skill grows them)
    if (/rogue|ranger|monk|bard/.test(cls)) h.skills.Stealth = DS.mod(abil.dex) + 2;
    if (/rogue|ranger|druid|barbarian|cleric/.test(cls)) h.skills.Perception = DS.mod(abil.wis) + 2;
    if (cls === 'rogue') h.expertise = (c.expertise || []).slice(); // (Expertise at 1: both twice over)
    R.refresh(h, true);
    if (!(race.relentless)) delete h.feats.relentless; // (R.refresh gives every paladin Lymen's half-orc Relentless)
    else h.feats.relentless = 1;
    // a specialist (11-10, Griz: "+1 slot per level for only taking from one school" -- the General first, his lean for specialist NPCs): one more slot at each spell level it has
    if (spec.specialist && h.slots) { var sm0 = (h.slotsMax || h.slots).slice(); h.slots = h.slots.map(function (n) { return n > 0 ? n + 1 : n; }); h.slotsMax = sm0.map(function (n) { return n > 0 ? n + 1 : n; }); h.specialist = spec.specialist; }
    // the class features past the 8-bit game's refresh (09-30; js/features.js): the Fiend's Dark One's Own Luck (6; a short rest), the
    // sorcerer's metamagic (3: two options, a third at 10, a fourth at 17), the Hunter's Defensive Tactics (7: Escape the Horde unless the spec
    // says 'multiattack' or 'steelwill'), the warlock's Pact Boon (3: below)
    if (sub === 'The Fiend' && lvl >= 6) h.feats.darkLuck = 1;
    // the Pact of the Fae King (ours, 11-25 -- NPC.SUBS above; js/features.js): GLAMOUR at 1 (the sheet's; Disguise Self is not on the grid), GONE FROM SIGHT at 6 (once a short rest),
    // HE SHOWS, NEVER SPEAKS at 10 (NPC.unit: no charm), THE PASTIME at 14 (once a long rest)
    if (sub === NPC.FAE && cls === 'warlock') { h.glamour = true; if (lvl >= 6) h.feats.goneFromSight = 1; if (lvl >= 10) h.unCharmed = true; if (lvl >= 14) h.feats.pastime = 1; }
    if (sub === 'the Drillyard' && cls === 'fighter' && lvl >= 3) { h.feats.openings = spec.openings || (lvl >= 7 ? 3 : 2); h.plays = (window.DS.R.playsFix(spec.plays) || ['bind', 'breakstride', 'pinshield', 'callmark', 'holdground']).slice(0, lvl >= 7 ? 5 : 3); } // (WHEEL gone to the feat Soldiering, 11-20: R.playsFix) // (the Drillyard's openings, a short rest, and its plays: js/features.js F.drill -- ours, 10-30)
    if (sub === 'the Threshing Floor' && cls === 'fighter' && lvl >= 3) h.feats.upOff = 1; // (Up Off the Floor, once a long rest: rules.js RU.startTurn -- ours, 10-30)
    if (sub === 'the Lampwright' && cls === 'rogue' && lvl >= 3) h.known = (h.known || []).concat(['light', 'dancinglights'].filter(function (id) { return (h.known || []).indexOf(id) < 0; })); // (Wick-Lore: Light and Dancing Lights, INT -- ours, 11-03)
    if (cls === 'sorcerer' && lvl >= 3) h.metamagic = (spec.metamagic || c.metamagic || []).slice(0, lvl >= 17 ? 4 : lvl >= 10 ? 3 : 2);
    if (cls === 'ranger' && sub === 'Hunter' && lvl >= 7) h.hunterDef = ['horde', 'multiattack', 'steelwill'].indexOf(spec.hunterDef || spec.hunterDefense) >= 0 ? (spec.hunterDef || spec.hunterDefense) : 'horde'; // (spec.hunterDef: the maker's and the pick's, 11-20; hunterDefense: a hand-written spec's, as before)
    if (cls === 'ranger' && sub === 'Hunter' && lvl >= 3) h.prey = ['colossus', 'giantkiller', 'hordebreaker'].indexOf(spec.prey) >= 0 ? spec.prey : 'colossus'; // (the Hunter's Prey, 11-20: NPC.OPTIONS.ranger)
    if (cls === 'warlock' && lvl >= 3 && spec.pact === 'blade') { // the pact weapon in hand; what it carried takes the second place
      var carried = h.equip.weapon; h.pact = 'blade'; h.equip.weapon = spec.pactForm || 'rapier';
      if (!('alt' in spec)) h.alt = carried !== h.equip.weapon ? carried : c.kit.alt;
    }
    // the spells: the class's list (or the spec's), cut to what the level knows or prepares
    if (RC.caster) {
      var cc = c;
      if (spec.spells) cc = Object.assign({}, c, { spells: spec.spells });
      // (a warlock's patron, 11-25: its own list, the built ones -- the Mirror's and the Fae King's known first, the Fiend's after the card's -- and the Fiend's own off another
      // patron's: NPC.SUBS[sub].expanded, patronSpells. Till 11-25 the Mirror's was laid first over the card's whole list, the Fiend's in it, its unbuilt two known in place of others)
      var psS = patronSpells(cls, cc.spells, sub, lvl); if (psS) cc = Object.assign({}, cc, { spells: psS });
      if (NPC.SUBS[sub] && NPC.SUBS[sub].always) cc = Object.assign({}, cc, { always: NPC.SUBS[sub].always }); // (our own domains' lists, in the Life Domain's place)
      // a named one's own list, with its domain's always-prepared spells on top (09-28g: Torvald's Vigil)
      h.known = spec.known && spec.away ? awayList(cc, cls, lvl, abil, spec.known, spec.grow, h.land)
        : spec.known ? spec.known.concat(subAlways(sub, lvl), landSpells(cc, lvl, h.land)).filter(function (id, i, a) { return a.indexOf(id) === i; }) : spellsFor(cc, cls, lvl, abil, sub, h.land);
      // a word's spells above its highest slot wait in the word for the levels that bring the slots (SRD 5.1: a caster learns spells of a level it has slots
      // for) -- a word made at a higher level and walked down, or made before the maker's list kept to the slots; 10-21, Griz: "The Sorc was showing spell slots
      // for like 3rd and 4th level (0 slots, but on the wheel)"
      if (spec.known && !spec.away) { var topS = 0; (h.slotsMax || []).forEach(function (n, i) { if (n > 0) topS = i + 1; }); h.known = h.known.filter(function (id) { var s0 = D.magic.data(id); return !s0 || !(s0.level > 0) || s0.level <= topS; }); }
      // the camp's morning (js/camp.js o.ours, 09-29): the day's spells as chosen there, over the cantrips and the always-prepared
      if (spec.prepared) {
        var alw = alwaysOf(cc, sub, lvl, h.land), keep = h.known.filter(function (id) { var s = D.magic.data(id); return !s || !(s.level > 0) || alw.indexOf(id) >= 0; });
        h.known = keep.concat(spec.prepared).filter(function (id, i, a) { return a.indexOf(id) === i; });
      }
      if (pkd) h.known = h.known.filter(function (id) { return pkd.drop.indexOf(id) < 0; }).concat(pkd.add).filter(function (id, i, a) { return a.indexOf(id) === i; }); // (the card's swaps)
    }
    // Pact of the Tome (SRD 5.1, 3rd): the Book of Shadows -- three cantrips from any class's list, cast at will, and not counted against the
    // cantrips known; warlock spells for her though they are not on its list (the built ones only: a cantrip not built is not on the ring)
    if (cls === 'warlock' && lvl >= 3 && spec.pact === 'tome') {
      h.pact = 'tome'; h.tome = (spec.tome || c.tome || []).filter(function (id) { return !!D.SPELLS[id]; });
      h.known = h.known.concat(h.tome).filter(function (id, i, a) { return a.indexOf(id) === i; });
    }
    // our own subclasses' per-rest uses (js/features.js): the Window's Hand on the Neck, the Vigil's Keeper's Ward -- WIS a long rest
    if (NPC.SUBS[sub] && NPC.SUBS[sub].uses) h.feats[NPC.SUBS[sub].uses] = Math.max(1, DS.mod(abil.wis));
    if (cls === 'warlock') {
      var inv = []; Object.keys(c.invocations || {}).forEach(function (k) { if (lvl >= +k) inv = c.invocations[k].slice(); }); h.invocations = spec.invocations ? spec.invocations.slice() : inv;
      if (sub === 'The Mirror') h.mirrorEye = true; // (RULED 09-28: the pact of the Mirror's class feature)
    }
    if (spec.guardianText) h.guardianText = spec.guardianText;
    // a caster who wears no armour walks in under Mage Armor, cast that morning and paid for (the fixture's Aurdin: save.js)
    // (a named one away from its register walks in as the class's own would: Willem at 7 has his Mage Armor up)
    // (the camp says yes or no itself: spec.mageArmor)
    var wantMA = spec.mageArmor != null ? !!spec.mageArmor : (!spec.noPrecast || spec.away);
    if (wantMA && h.known.indexOf('mageArmor') >= 0 && !R.armored(h) && h.slots && h.slots[0] > 0) { h.conds.mageArmor = 1; h.slots[0]--; }
    // the camp's morning (js/camp.js o.ours): what was cast on him before the fight (Mage Armor, Light -- the grid's conditions), the
    // slot levels he spent casting ahead, and Aid's +5
    if (spec.conds) Object.keys(spec.conds).forEach(function (k) { h.conds[k] = spec.conds[k]; });
    (spec.spend || []).forEach(function (lv) { for (var i = lv - 1; i < (h.slots || []).length; i++) if (h.slots[i] > 0) { h.slots[i]--; break; } });
    if (spec.aid) { h.maxhp += spec.aid; h.conds.aid = spec.aid; }
    if (spec.conjured) h.conjured = spec.conjured; // (Conjure Elemental cast at the camp: the kind that walks in beside him -- js/walls.js)
    h.hp = h.maxhp;
    NPC.carry(h, spec); // (the Pocket DM's ladder: what the last fight and the short rest left -- 10-02)
    return h;
  };
  // what a character walks in with between the Pocket DM's rungs (deep16/js/pocket.js, 10-02): the hit points left, the slots left, the
  // per-rest features as the rest left them. Nothing said: whole
  NPC.carry = function (h, spec) {
    if (spec.hpLeft != null) { h.hp = Math.max(0, Math.min(h.maxhp, spec.hpLeft)); h.ko = h.hp <= 0; }
    if (spec.slotsLeft) h.slots = spec.slotsLeft.slice();
    if (spec.featsLeft) Object.keys(spec.featsLeft).forEach(function (k) { h.feats[k] = spec.featsLeft[k]; });
    if (spec.condsLeft) Object.keys(spec.condsLeft).forEach(function (k) { h.conds[k] = spec.condsLeft[k]; });
    return h;
  };
  // the Pocket DM's winnings worn (10-02, Griz: "pick a random character on victory and give magic item appropriate to class"): each id goes
  // in the slot its kind names, if the class may carry it (R.canEquip: the weapon's group, the armour's weight, a shield with a free hand)
  // (10-06: the place is the item's own -- js/rules.js R.slotFor: a ring the first free hand of two, boots the feet, a periapt the neck; a sheet that keeps a
  // list of bonds (a story hero's) takes up what it wears at once, as at a rest)
  NPC.wear = function (h, ids) {
    (ids || []).forEach(function (id) {
      var off = /^no(weapon|armor|shield|offhand|ring|ring2|cloak|feet|neck|wand|eyes)$/.exec(id); if (off) { h.equip[off[1]] = null; return; } // (a card's GEAR: the place's own taken off, 10-17; any worn place too, his "removing it from barley doesn't take - doesn't go in pack, is on him again when you hit 'gear'")
      var ao = /^altown:(.+)$/.exec(id); if (ao) { if (DS.DATA.items[ao[1]] && DS.DATA.items[ao[1]].weapon) { h.alt = ao[1]; h.altPack = false; } return; } if (id === 'noalt') { if (h.altOwn === undefined) h.altOwn = h.alt || null; h.alt = null; h.altNone = true; return; } /* (NONE on EQUIP's ALT row, 11-11: js/menu.js altCands) */ // (its own second weapon, traded in a fight: js/battle.js swapGear -- 11-10)
      var al = /^alt:(.+)$/.exec(id); if (al) { var ia = DS.DATA.items[al[1]]; if (ia && ia.weapon) { if (h.altOwn === undefined) h.altOwn = h.alt || null; h.alt = al[1]; h.altPack = true; } return; } // (EQUIP's ALT row: a thrown weapon from the pack, thrown from its stack -- js/battle.js; altOwn: what the word carried -- 11-10)
      var oh = /^off:(.+)$/.exec(id); if (oh) { var io = DS.DATA.items[oh[1]]; if (io && R.offhandWeapon && R.offhandWeapon(io) && R.canEquip(h, io)) { h.equip.offhand = oh[1]; h.equip.shield = null; } return; } // (a weapon in the off hand: the second sword)
      var it = DS.DATA.items[id], slot = it && R.slotFor(h, it);
      if (!slot) return;
      if (it.kind !== 'cloak' && !R.canEquip(h, it)) return;
      h.equip[slot] = id;
      if (slot === 'weapon' && it.weapon && (it.weapon.props || []).indexOf('two-handed') >= 0) h.equip.shield = null; // (both hands)
      // (a wand in the main hand, as a weapon is -- RULED 11-24, Griz: "Like a main hand weapon": the weapon it held carried as the second, if none is, for a swap in the fight;
      // js/magicitems.js MI.inHand)
      if (slot === 'wand' && h.equip.weapon) { if (!h.alt) { h.alt = h.equip.weapon; h.altPack = false; } h.equip.weapon = null; }
    });
    if (h.attuned) R.attune(h);
    return h;
  };
  // the always-prepared at a level: our own domain's list (in the Life Domain's place), else the class's
  function alwaysOf(c, sub, lvl, land) {
    if (NPC.SUBS[sub] && NPC.SUBS[sub].always) return subAlways(sub, lvl).concat(landSpells(c, lvl, land));
    var a = landSpells(c, lvl, land); Object.keys(c.always || {}).forEach(function (k) { if (lvl >= +k) a = a.concat(c.always[k]); }); return a;
  }
  // the tester ladder's camp (js/camp.js o.ours, 09-29): what one of ours may prepare at the spec's level -- the register's list, the
  // grow picks and the class's list to the highest slot, the built ones only (a spell not built yet is simply not on it); how many (the
  // class's count); the domain's always-prepared, uncounted; and the class's own default day. Null for one who casts nothing
  // THE REGISTER'S LIST (11-14, Griz: "Made characters can be imports where they choose their spells, by level when they're done setting the level"): what a class may know or
  // prepare at a spell level by the SRD 5.1 (data/spell-lists.js, written by tools/spell-lists.py from srd/10-spell-lists.md), the ones built on the grid. A made character's pick
  // pages offer these after the class's own list (NPC.CLASSES[cls].spells: still the default the pages mark, and where our own spells live); a class card's and a named one's lists
  // are as they were. spec.custom is the mark of a made one (NPC.decode, the maker's mkSpec)
  NPC.registerList = function (cls, L) { var t = (D.SPELL_LISTS || {})[cls]; return ((t && t[L]) || []).filter(function (id) { var s = D.magic.data(id); return !!s && (s.level || 0) === L; }); };
  NPC.prepInfo = function (spec) {
    var c = C[spec.cls], RC = R.CLASSES[spec.cls];
    if (!c || !RC || !RC.caster || !(c.prepares || c.known)) return null;
    var h = NPC.sheet(Object.assign({}, spec, { prepared: null, conds: null, spend: null, aid: 0, mageArmor: false }));
    var lv = function (id) { var s = D.magic.data(id); return s ? s.level || 0 : -1; }, uniq = function (id, i, a) { return a.indexOf(id) === i; };
    var top = 0; (h.slotsMax || []).forEach(function (n, i) { if (n > 0) top = i + 1; });
    var n = c.known ? c.known[h.lvl - 1] : Math.max(1, DS.mod(h.abil[c.prepares]) + (c.half ? Math.floor(h.lvl / 2) : h.lvl));
    if (c.half && h.lvl < 2) n = 0;
    // (a warlock's: its patron's list -- its own offered, the Fiend's own only to the Fiend's: patronSpells, 11-25)
    var alw = alwaysOf(c, h.subclass, h.lvl, h.land), g = spec.grow || {}, sp = patronSpells(spec.cls, c.spells, h.subclass, h.lvl) || c.spells || {}, pool = (spec.known || []).slice();
    for (var L = 1; L <= top; L++) pool = pool.concat(g[L] || [], sp[L] || []);
    if (spec.custom && spec.register !== false) for (var Lr = 1; Lr <= top; Lr++) pool = pool.concat(NPC.registerList(spec.cls, Lr)); // (a made one: the SRD's list for its class after the class's own, 11-14)
    pool = pool.filter(uniq).filter(function (id) { var L2 = lv(id); return L2 >= 1 && L2 <= top && alw.indexOf(id) < 0; })
      .map(function (id, i) { return { id: id, i: i, lv: lv(id) }; }).sort(function (a, b) { return a.lv - b.lv || a.i - b.i; }).map(function (x) { return x.id; });
    return { n: n, top: top, pool: pool, always: alw.filter(function (id) { return lv(id) >= 0 && lv(id) <= top; }), def: h.known.filter(function (id) { return lv(id) >= 1 && alw.indexOf(id) < 0; }) };
  };
  // a card's level choices past the increase (10-17, the Pocket DM's EDIT -- Griz: "For the named characters let's add an edit toggle on the level select screen,
  // where they get full edit of torvald and aurdin and such"): spec.picks to the level, in order -- the archetype, the class options and the style in place of
  // the register's, the spells taken and the ones let go (drop) over its list. Null when the picks hold only increases (NPC.sheet reads those itself)
  function pickedOver(spec, lvl) {
    var P = spec.picks; if (!P) return null;
    var out = { fields: {}, add: [], drop: [] }, any = false;
    Object.keys(P).map(Number).sort(function (a, b) { return a - b; }).forEach(function (L) {
      var p = P[L] || {}; if (L > lvl) return;
      if (p.archetype != null) { out.fields.subclass = p.archetype; any = true; }
      R.PICK_OPTS.forEach(function (k) { if (p[k] != null) { out.fields[k] = p[k]; any = true; } });
      (p.drop || []).forEach(function (id) { out.drop.push(id); out.add = out.add.filter(function (x) { return x !== id; }); any = true; });
      (p.spells || []).concat(p.cantrip || []).forEach(function (id) { out.add.push(id); out.drop = out.drop.filter(function (x) { return x !== id; }); any = true; });
    });
    return any ? out : null;
  }
  // a class sheet's level-up as the one pick page asks it (10-17 -- the Pocket DM's maker, Griz: "Ideally this wouldn't level until next, then you'd have to walk all
  // the way through each one for that character", and a named card's EDIT): what level L gives over L-1 -- the increase, the subclass at its level, the cantrips
  // and spells it adds (the new ones of its list marked, any of the class's up to the level's slots offered), the class options as their counts grow
  // (invocations, metamagic) or at their level (the pact, the land), the fighting style at its level. spec: the character (its picks, its list, at any level);
  // o.known: the spells it has at L-1 (else its sheet's); o.classDefaults: the class's own new spells marked, not its list's (the maker, whose list is the
  // player's). Returns { lvl, asks, lines }: asks empty when the level gives nothing to choose; lines, what the level gave
  NPC.levelAsks = function (spec, L, o) {
    o = o || {};
    var cls = spec.cls, c = C[cls], RC = R.CLASSES[cls], at = function (s, lv) { return NPC.sheet(Object.assign({}, s, { lvl: lv })); };
    var hL = at(spec, L), hP = L > 1 ? at(spec, L - 1) : null, asks = [], name = spec.name || RC.name;
    var fill = function (took, ids, n) { return took.concat(ids.filter(function (id) { return took.indexOf(id) < 0; })).slice(0, n); }; // (the class's own, topped up from the list to the count: CONFIRM is never short on its own picks)
    var lines = [L > 1 ? name + ' is now level ' + L + '! Max HP +' + (hL.maxhp - hP.maxhp) + '.' : name + ' at level 1: HP ' + hL.maxhp + '.'];
    if (hL.asiAt && hL.asiAt[L]) asks.push({ kind: 'asi', need: 2, took: hL.asiAt[L] });
    var scl = R.SUBCLASSES[cls];
    if (scl && L === scl.at) asks.push({ kind: 'archetype', word: scl.word, need: 1, took: scl.opts.some(function (x) { return x.name === hL.subclass; }) ? hL.subclass : scl.opts[0].name,
      rows: scl.opts.map(function (x) { return { id: x.name, name: x.name + (x.srd ? '' : ' *'), desc: x.desc || '', max: 1 }; }) });
    if (RC.caster && (c.prepares || c.known)) {
      var have = o.known || (hP ? hP.known : []), lv = function (id) { var s = D.magic.data(id); return s ? s.level || 0 : -1; };
      var row = function (id) { var s = D.magic.data(id); return { id: id, name: s.name, desc: s.desc || '', lv: s.level || 0, max: 1, off: '' }; };
      var dS = o.classDefaults ? Object.assign({}, spec, { known: null }) : spec, dL = at(dS, L).known, dP = L > 1 ? at(dS, L - 1).known : [];
      var fresh = dL.filter(function (id) { return dP.indexOf(id) < 0 && have.indexOf(id) < 0; });
      var nc = function (x) { return c.cantrips ? c.cantrips[x - 1] || 0 : 0; }, kc = nc(L) - (L > 1 ? nc(L - 1) : 0);
      if (kc > 0) {
        var cpool = ((c.spells && c.spells[0]) || []).concat(spec.custom ? NPC.registerList(cls, 0) : []).filter(function (id, i, a) { return a.indexOf(id) === i && lv(id) === 0 && have.indexOf(id) < 0; }); // (a made one: the SRD's cantrips for its class too, 11-14)
        if (cpool.length) asks.push({ kind: 'cantrip', need: kc, took: fill(fresh.filter(function (id) { return cpool.indexOf(id) >= 0; }), cpool, kc), rows: cpool.map(row) });
      }
      var iL = NPC.prepInfo(Object.assign({}, dS, { lvl: L })), iP = L > 1 ? NPC.prepInfo(Object.assign({}, dS, { lvl: L - 1 })) : null, ks = iL ? iL.n - (iP ? iP.n : 0) : 0;
      if (ks > 0) {
        var pool = iL.pool.filter(function (id) { return have.indexOf(id) < 0; });
        if (pool.length) asks.push({ kind: 'spells', book: cls === 'wizard', need: ks, took: fill(fresh.filter(function (id) { return pool.indexOf(id) >= 0; }), pool, ks), rows: pool.map(row) });
      }
    }
    (NPC.OPTIONS[cls] || []).forEach(function (op) {
      if (L < op.at || (op.sub && hL.subclass !== op.sub)) return; // (an archetype's own: the Drillyard's plays)
      var nN = op.count ? op.count(L) : 1, nP = L - 1 < op.at ? 0 : op.count ? op.count(L - 1) : 1, cur = hL[op.key];
      if (nN <= nP) return;
      asks.push({ kind: 'option', key: op.key, word: op.word, need: nN, one: !op.count, took: op.count ? fill((cur || []).filter(function (id) { return op.opts.some(function (x) { return x.id === id; }); }), op.opts.map(function (x) { return x.id; }), nN) : (op.opts.some(function (x) { return x.id === cur; }) ? cur : null),
        rows: op.opts.map(function (x) { return { id: x.id, name: x.name, desc: x.desc || '', max: 1 }; }) });
    });
    if (R.STYLE_AT[cls] === L && (R.STYLE_FOR[cls] || []).length) asks.push({ kind: 'option', key: 'style', word: 'STYLE', need: 1, one: true, took: (R.STYLE_FOR[cls] || []).indexOf(hL.style) >= 0 ? hL.style : null,
      rows: R.STYLE_FOR[cls].map(function (k) { return { id: k, name: R.STYLES[k].name, desc: R.STYLES[k].words || '', max: 1 }; }) });
    return { lvl: L, asks: asks, lines: lines, h: hL }; // (h: the sheet at L, the page's scratch)
  };
  // the class's figure, or its race's where one is drawn (npc<class>_<race>_p0: the dragonborn's and the tiefling's, 10-03, Griz: "1 per class")
  function classLook(cls, race) { var k = C[cls] && C[cls].look, r = k && race && race !== 'human' ? k.replace('_p0', '_' + race + '_p0') : null; return r && D.SHEETS && D.SHEETS[r] ? r : k || null; }
  // the figure the camp draws for a spec: a named one's own, else the class's (its race's)
  NPC.lookOf = function (spec) {
    var L = spec && spec.hero && D.save && D.save.LOOK && D.save.LOOK[spec.hero]; // (a hero's look by what he wears -- Aurdin's two mantles, Barley's coat or mail: save.js SV.look, 10-20)
    if (L && (L.robe || L.mail || L.armor)) { var hs = null; try { hs = NPC.heroSheet(spec); } catch (e) { hs = null; } return D.save.look(spec.hero, null, hs).sheet; }
    return spec.look || classLook(spec.cls, spec.race);
  };

  // ------------------------------------------------------------------ the unit (on either side): the heroes' shape (save.js unitOf), and the rest
  NPC.unit = function (h, side, o) {
    o = o || {};
    var c = C[h.cls], race = NPC.RACES[h.race] || NPC.RACES.human;
    var u = D.save.unitOf(h, side !== 'party', null);
    u.kind = 'npc' + h.cls; // (no bestiary kind: nothing keyed to a kind -- the wheelwright's bolt, a fight's roster -- takes it for one)
    u.side = side || 'foe'; u.guest = false; u.npc = true; u.classAI = true; // (on the party's side it is the player's to run, unless the bench runs it)
    u.id = o.id || h.id; u.name = h.name; u.named = !!o.named || !!h.named;
    u.sheet = o.sheet || classLook(h.cls, h.race); u.race = h.race; u.type = 'humanoid';
    u.speed = (race.speed || 30) + (h.cls === 'monk' && h.lvl >= 2 ? (h.lvl >= 6 ? 15 : 10) : 0) + (h.cls === 'barbarian' && h.lvl >= 5 ? 10 : 0);
    u.dvBase = Math.max(race.dv || 0, u.dvBase || 0); u.darkvision = R.darkvisionWith ? R.darkvisionWith(h, u.dvBase) : Math.max(race.dv || 0, u.darkvision || 0); // (the race's, then the Goggles of Night over it: 11-15)
    if (h.invocations && h.invocations.indexOf('devilsight') >= 0) u.devilSight = true; // Devil's Sight: sees in any dark, the magical too, to 120 ft
    if (race.resist) u.resist = (u.resist || []).concat(race.resist).filter(function (x, i, a) { return a.indexOf(x) === i; }); // (beside what is worn: a Ring of Resistance, save.js unitOf)
    if (race.poisonAdv) u.poisonAdv = true; // (Dwarven Resilience's advantage on saves against poison: rules.js RU.poisonAdv)
    if (race.fey) u.fey = true; // (Fey Ancestry: no magic puts it to sleep)
    if (race.savage) u.savage = true;
    if (race.lucky) u.lucky = true; if (race.brave) u.brave = true; if (race.nimble) u.nimble = true; if (race.gnomeCunning) u.gnomeCunning = true; // (the halfling's and the gnome's, 11-14: rules.js)
    if (h.mirrorEye) u.mirrorEye = true;
    if (h.glamour) u.glamour = true; // (the Pact of the Fae King's GLAMOUR, 11-25: the sheet's, nothing on the grid)
    if (h.unCharmed) { u.unCharmed = true; u.condImmune = (Array.isArray(u.condImmune) ? u.condImmune : []).concat(['charmed', 'hypnotized']).filter(function (x, i, a) { return a.indexOf(x) === i; }); } // (HE SHOWS, NEVER SPEAKS, the Fae King's 10th: she can't be charmed -- Hypnotic Pattern's charm is the grid's 'hypnotized', rules.js RU.immuneTo)
    if (h.lupine) { u.darkvision = Math.max(u.darkvision || 0, 60); u.keenSenses = true; u.raceName = 'Lupine'; } // (a Lupine, GreyFang's people, 10-08: darkvision 60, keen hearing and smell -- battle.js search)
    if (h.grimlock) { u.blindsight = Math.max(u.blindsight || 0, 30); u.keenSenses = true; u.raceName = 'Half-elf, grimlock-made'; } // (the General's grimlock twist, 11-10: the SRD grimlock's blindsight 30 ft and Keen Hearing and Smell)
    // natural weapons (the General's claws and bite, 11-10): STR and his proficiency, the first in hand; `combo` the Attack action's swings in order (js/tactics.js attacksWith, swingAll)
    if (h.naturals) {
      var nat = {}, sm = DS.mod(h.abil.str);
      Object.keys(h.naturals).forEach(function (k) { var n = h.naturals[k]; nat[k] = { id: null, name: n.name, atk: R.prof(h.lvl) + sm, dice: n.dice, mod: sm, type: n.type, props: [], natural: true, fx: 'bolt', reach: null, ranged: false, range: null }; });
      var combo = (h.combo || [Object.keys(nat)[0]]).map(function (k) { return nat[k]; });
      u.weapon = combo[0]; u.combo = combo.length > 1 ? combo : null; u.alt = null;
    }
    if (h.id === 'generalgrim' || h.name === 'General Grimlock Grim') u.necroHand = (D.generalCut && D.generalCut.HEAL) || true; // (Garland's necrotic heals him: js/magic.js, 12-23)
    if (h.counterMin) u.counterMin = h.counterMin; // (js/grimoire.js M.counterAsk)
    if (h.twoActions) u.twoActions = true; // (two actions a turn, never two spells: js/tactics.js TX.turn)
    u.plays = window.DS.R.playsFix(h.plays) || null; u.metamagic = h.metamagic || null; u.hunterDef = h.hunterDef || null; u.prey = h.prey || null; u.pact = h.pact || null; u.tome = h.tome || null; // (js/features.js reads them)
    // Pact of the Blade (SRD 5.1): proficient with the pact weapon while she wields it, and it counts as magical
    if (h.pact === 'blade' && u.weapon) { u.weapon = Object.assign({}, u.weapon, { magic: true, pact: true, name: u.weapon.name + ' (pact)' }); if (!R.isProfWeapon(h, R.weaponOf(h))) u.weapon.atk += R.prof(h.lvl); }
    u.invocations = h.invocations || null;
    if (h.conjured) u.conjured = h.conjured; // (seated by battle.js as the fight begins: js/walls.js W.seatConjured)
    if (h.guardianText) u.guardianText = h.guardianText;
    // Fiendish Vigor (an invocation): False Life at will -- she walks in with it
    if ((u.invocations || []).indexOf('fiendishvigor') >= 0) u.temp = Math.max(u.temp || 0, D.roll('1d4+4').total);
    // Armor of Shadows (the SRD's invocation, 11-20): Mage Armor on herself at will -- she walks in with it, as with the Vigor: AC 13 + DEX while she wears no armour
    // (a shield still adds its 2). Nothing ends it in the fight (the seat's call: a Dispel Magic does not strip it -- she would cast it again at will)
    if ((u.invocations || []).indexOf('armorofshadows') >= 0 && !(h.equip && h.equip.armor)) { u.baseAC = Math.max(u.baseAC || 0, 13 + D.mod(h.abil.dex) + (h.equip && h.equip.shield ? 2 : 0)); u.armorOfShadows = true; }
    // Thirsting Blade (the SRD's invocation, 11-20; "Prerequisite: 5th level, Pact of the Blade feature"): two attacks with the pact weapon on the Attack action
    if ((u.invocations || []).indexOf('thirstingblade') >= 0 && h.pact === 'blade' && h.lvl >= 5 && u.weapon && u.weapon.pact) { u.attacksBase = Math.max(u.attacksBase || 1, 2); u.attacks = Math.max(u.attacks || 1, 2); u.thirsting = true; }
    if (h.cls === 'barbarian' && h.lvl >= 2) u.conds.dangerSense = true;
    // the Circle of the Land (SRD 5.1): Land's Stride (6) -- nonmagical difficult ground costs nothing (grid.js stepCost), advantage on the save
    // against magically made plants (Entangle); Nature's Ward (10) -- no poison, no disease, and no elemental or fey charms or frightens it
    if ((h.cls === 'druid' && h.lvl >= 6 && h.land) || (h.cls === 'ranger' && h.lvl >= 8)) u.landsStride = true; // (the ranger's own Land's Stride, SRD 5.1, 8th: the same words -- no ranger had it, found 10-08 building GreyFang)
    if (h.cls === 'druid' && h.lvl >= 10 && h.land) { u.natureWard = true; u.immune = (u.immune || []).concat(['poison']); u.condImmune = (u.condImmune || []).concat(['poisoned', 'diseased']); }
    if (h.cls === 'barbarian' && h.lvl >= 7) u.initAdv = true; // Feral Instinct (7): advantage on initiative (battle.js run); the surprise half is js/features.js F.feral
    u.facing = 1;
    // a second weapon to draw (the class AI's): a bow for the swordsman, a sword for the bowman, handaxes to throw
    if (h.alt) { var h2 = Object.assign({}, h, { equip: Object.assign({}, h.equip, { weapon: h.alt, shield: DS.DATA.items[h.alt] && (DS.DATA.items[h.alt].weapon.props || []).indexOf('two-handed') >= 0 ? null : h.equip.shield }) }); u.alt = D.save.weaponOf(h2); if (NPC.THROWN[h.alt]) { var wdT = DS.DATA.items[h.alt] && DS.DATA.items[h.alt].weapon; if (wdT && wdT.versatile && u.alt.dice === wdT.versatile) u.alt.dice = wdT.dmg; /* (thrown, it is one hand's: the versatile die is a two-handed melee blow's -- SRD 5.1 Versatile; 11-10, his record of 11-09: the druid's spear flew for 1d8, R.twoHanded with no shield) */ u.alt.ranged = true; u.alt.thrown = true; u.alt.range = NPC.THROWN[h.alt]; u.alt.count = (C[h.cls] && C[h.cls].kit.alt === h.alt && NPC.THROWN_N[h.cls]) || 1; } }
    return u;
  };
  // a named foe of the bestiary built by its class (data/foes.js `build`: Torvald, Amara, Willem): the class unit, and everything the
  // fight and the 8-bit seam read off the sheet kept -- its kind and its place in the 8-bit list, its art, its name, its register HP,
  // and the story's own ways (yields, flees, the traces, a Darkness thrown as she runs)
  NPC.fromFoe = function (B, f, d) {
    var spec = Object.assign({ id: f.id }, NPC.NAMED[d.build], { hp: d.hp, name: d.name });
    var u = NPC.unit(NPC.sheet(spec), 'foe', { id: f.id, sheet: d.sheet, named: d.named });
    u.kind = f.kind; u.i8 = f.i8; u.cr = d.cr; u.named = !!d.named;
    if (f.side) u.side = f.side; u.ally = !!f.ally; // (a fight's own ally built by its class: GreyFang in his pit, 10-08 -- battle.js gives allies the party's side)
    if (f.fated) u.fated = true; // (fated: goes down at 0, never dies in the fight -- his end is the story's, js/trophy.js; battle.js hurt)
    u.x = f.at ? f.at[0] : 0; u.y = f.at ? f.at[1] : 0; u.facing = 1; u.speed = d.speed || u.speed; // (where the fight stands it, as makeFoe does)
    u.hidden0 = !!f.hidden; u.traces = !!f.traces; u.ethereal = !!f.ethereal;
    u.yields = !!d.yields; u.flees = !!d.flees && !(B.fight && (B.fight.noFlee || B.fight.runWhenHurt));
    u.darkness = d.darkness ? { r: d.darkness.r, range: d.darkness.range, chance: d.darkness.chance, used: false, spell: true } : null;
    u.darkvision = Math.max(u.darkvision || 0, d.darkvision || 0);
    if (d.resist) u.resist = (u.resist || []).concat(d.resist).filter(function (x, i, a) { return a.indexOf(x) === i; });
    u.lightSensitive = !!d.lightSensitive; u.condImmune = d.condImmune || null; u.perception = d.perception || u.perception;
    u.type = d.type || 'humanoid';
    if (d.buildAC) { u.baseAC = d.ac; if (d.metalArmor) u.metalArmor = d.metalArmor; } // (the block's armour where the game's items have none: the Dominion's plate and breastplate, 11-24)
    return u;
  };
  // a guest of the 8-bit game whose register class the 8-bit sheet does not carry (Ingrith: a fighter there, a cleric in the
  // register): the grid lays the class's casting over the 8-bit unit -- its spells, its slots (what it spent stays spent: the
  // 8-bit sheet keeps them till its long rest), its DC by the class's ability
  NPC.overlay = function (u, h) {
    var o = NPC.NAMED[h.id]; if (!o || !o.overlay || h.cls === o.cls) return u; // (the sheet is the class's already: nothing to lay over)
    var RC = R.CLASSES[o.cls], ab = RC.cast, prof = R.prof(u.lvl);
    u.cls = o.cls; u.known = o.known.slice();
    u.slots = h.slots && h.slots.length === o.slots.length ? h.slots.slice() : o.slots.slice(); u.slotsMax = o.slots.slice();
    u.spellDC = 8 + prof + DS.mod(u.abil[ab]); u.spellAtk = prof + DS.mod(u.abil[ab]);
    return u;
  };
  // (the paladin's Command, Branding Smite, Magic Weapon and his oath's Protection from Evil and Good and Sanctuary were this page's
  // alone till 09-28g; RULED then, Griz: "they have to be able to transfer back and forth from 16bit fights" -- they are js/rules.js
  // R.PALADIN_SPELLS / R.oathSpells now, one law for both games, and the 8-bit battle casts them)
  // thrown weapons read as ranged when thrown (SRD 5.1: the handaxe, the dagger 20/60)
  NPC.THROWN = { handaxe: [20, 60], dagger: [20, 60], spear: [20, 60], lighthammer: [20, 60] };
  // how many it carries to throw (the grid's rules §2.16, RULED 10-06: a count, no pick-up -- battle.js spendThrow): the SRD 5.1 starting kit's -- the barbarian's and the
  // fighter's two handaxes, the sorcerer's and the warlock's two daggers; one for any other (the bard's dagger, the paladin's and the monk's "any simple weapon")
  NPC.THROWN_N = { barbarian: 2, fighter: 2, sorcerer: 2, warlock: 2 };

  // how high a class NPC goes: 9 (the heroes' cap), the druid 12 (09-29, Griz: "please complete druid to 12 (game probably gonna get to the big
  // boys at some point)"; 09-30: "the above 9's we're just prepping in case we have combat involving special NPCs"). The URL's lvl may say 12;
  // NPC.sheet holds each class at its own ceiling
  NPC.MAXLVL = { druid: 12 };
  NPC.maxLvl = function (cls, named) { return (named && named.maxLvl) || NPC.MAXLVL[cls] || 9; }; // (a named one may stand past its class's: Pyro's 12)
  // a spec from a word: 'cleric', 'higertha', 'cleric:5', 'druid:3:dwarf'. A named one stands at its register's level (the story's
  // Talmok 3, Willem 5, Torvald 5) unless the word names another -- 'talmok:7' (09-28h: the Pocket DM, the tester ladder); built
  // away from it, `away` carries the register's level (NPC.sheet: the ASIs after it, the average HP, awayList)
  // The Pocket DM's words (10-02, deep16/js/pocket.js): `+item` after any word is a thing won and worn ('barley:5+dagger1', 'talmok:5:grown+ringofprotection');
  // one of the 8-bit game's own by name -- 'barley:5', 'brann', 'pyro' -- is built by the 8-bit's rules (NPC.heroUnit); a word beginning
  // '~' is a character of the player's own making, the whole sheet in the word (NPC.decode)
  NPC.spec = function (word, lvl) {
    var plus = String(word).split('+'), raw = plus[0], loot = plus.slice(1).filter(Boolean);
    var pk = loot.filter(function (p) { return p.charAt(0) === '^'; }); loot = loot.filter(function (p) { return p.charAt(0) !== '^'; }); // (a card's level picks, js/rules.js R.picksWord: 10-14)
    var sp = raw.charAt(0) === '~' ? NPC.decode(raw) : spec0(raw, lvl);
    if (sp && loot.length) sp.loot = (sp.loot || []).concat(loot);
    if (sp && pk.length && R.picksParse) sp.picks = R.picksParse(pk);
    return sp;
  };
  function spec0(word, lvl) {
    var bits = String(word).toLowerCase().split(':'), key = bits[0], L = +bits[1] || lvl || 1;
    var named = NPC.NAMED[key];
    // (Ingrith, 11-14, Griz: "Switch" -- she comes from her own Life Domain build, the first game's sheet (content/heroes.json, NPC.heroUnit: her name, her figure, her drafted list,
    // the 8-bit's rules), not the generator's cleric with her numbers. That sheet is her register's cleric 4 and learns no spell past it (the first game never levels her list): at any
    // other level there is no build of hers, and the generator's cleric stands in, by her name and in her figure)
    var hdN = named && named.overlay && DS.DATA.heroes && DS.DATA.heroes[key];
    if (hdN && hdN.cls === named.cls && (+bits[1] || named.lvl || L) === hdN.level) return { hero: key, cls: hdN.cls, lvl: hdN.level, name: hdN.name, named: true, guest: !!hdN.guest, look: (D.save.LOOK[key] || {}).sheet || key + '_p0' };
    // ('talmok:5:grown': the grown build even at the register's own level -- the tester ladder, 09-28h: "grown builds please")
    if (named) { var at = Math.max(1, Math.min(NPC.maxLvl(named.cls, named), +bits[1] || named.lvl || L)); return Object.assign({ id: key }, named, { lvl: at, away: named.lvl && (at !== named.lvl || bits[2] === 'grown') ? named.lvl : 0 }); }
    if (!C[key]) {
      var hd = DS.DATA.heroes && DS.DATA.heroes[key];
      if (hd && typeof hd === 'object' && hd.cls) return { hero: key, cls: hd.cls, lvl: Math.max(1, Math.min(12, +bits[1] || lvl || hd.level)), name: hd.name, named: true, guest: !!hd.guest, look: (D.save.LOOK[key] || {}).sheet || key + '_p0' };
      return null;
    }
    var gen = { cls: key, lvl: L, race: bits[2] || 'human' };
    if (C[key].pact) gen.pact = C[key].pact; // (the generic warlock takes the Tome; a named one -- Amara -- names her own or none)
    return gen;
  }
  // the 8-bit game's heroes and guests by name (content/heroes.json): the four as the ladder dresses them at a level (js/save.js SV.fixture: the
  // reward weapons, Barley's splint, Aurdin's morning Mage Armor; drawn back to 1 below their starts), a guest as the 8-bit game makes it
  // (R.makeHero at its register's level or higher: Brann, Hedda, Halldor, the trooper, Dace; Pyro at his 12, who fights his own way --
  // js/pyro.js -- so the class AI runs him on the party's side too). Ingrith too at her register's 4 (11-14: spec0); at any other level NPC.NAMED's cleric
  NPC.HEROES = ['barley', 'aurdin', 'vivian', 'lymen'];
  NPC.heroSheet = function (sp) {
    var id = sp.hero, d = DS.DATA.heroes[id], L = Math.max(1, Math.min(12, sp.lvl || d.level)), h;
    // (sp.morning: the Pocket DM's long rest chose the day -- js/pocket.js THE LONG REST, 10-17: built bare, nothing cast by itself, then its day's spells, what it
    // cast ahead and spent, Aid's +5, as NPC.sheet lays a class card's)
    if (NPC.HEROES.indexOf(id) >= 0) h = D.save.fixture(Math.min(9, L), sp.morning ? { bare: true } : undefined).party.filter(function (x) { return x.id === id; })[0];
    else {
      h = R.makeHero(id, Math.max(d.level, L));
      h.attacks = d.attacks; if (d.resist) h.resist = d.resist.slice(); h.guest = true; h.key = id;
      if (d.script) h.script = d.script; if (d.surgeAI) h.surgeAI = true;
    }
    // (the player's own picks a level gave, from the card -- js/rules.js R.repick against what the build took; the day's spells refilled: 10-14)
    if (sp.picks && R.repick) { R.repick(h, sp.picks); if (h.prepared && R.prepCount(h)) h.prepared = R.prepFill(h, D.save.spell); }
    if (sp.loot) NPC.wear(h, sp.loot);
    if (sp.morning) {
      if (sp.prepared && h.prepared && R.prepCount(h)) { var pool = R.prepPool(h, D.save.spell); h.prepared = sp.prepared.filter(function (x) { return pool.indexOf(x) >= 0; }).slice(0, R.prepCount(h)); }
      if (sp.conds) Object.keys(sp.conds).forEach(function (k) { h.conds[k] = sp.conds[k]; });
      (sp.spend || []).forEach(function (lv) { for (var i = lv - 1; i < (h.slots || []).length; i++) if (h.slots[i] > 0) { h.slots[i]--; break; } });
      if (sp.aid) { h.maxhp += sp.aid; h.hp = h.maxhp; h.conds.aid = sp.aid; }
    }
    NPC.carry(h, sp);
    return h;
  };
  NPC.heroUnit = function (sp, side, o) {
    o = o || {};
    var h = NPC.heroSheet(sp), guest = NPC.HEROES.indexOf(sp.hero) < 0;
    var u = D.save.unitOf(h, guest, null);
    u.id = o.id || sp.hero; u.side = side || 'party'; u.named = true; u.hero = sp.hero;
    if (guest) NPC.overlay(u, h);
    // the player's to run, every one -- but the king: his turn is his own (js/pyro.js), at full on the Pocket DM
    if (h.script) { u.guest = true; u.classAI = true; } else { u.guest = false; u.classAI = false; }
    if (sp.guestAI) { u.guest = true; u.classAI = true; } // (a watch, or the bench)
    if (u.side === 'foe') { u.guest = false; u.classAI = true; u.facing = 1; }
    return u;
  };
  // a character of the player's own, the whole sheet in one URL-safe word (the Pocket DM's maker, 10-02):
  //   ~<class>.<level>.<race>.<STR-DEX-CON-INT-WIS-CHA>.<weapon_armour_shield_second_ring_cloak>.<Name_With_Underscores>.<spell-spell-...>
  // The scores are the level-1 numbers as typed, race included; the ASIs come with the level (spec.asis). A max hit die a level, as the
  // heroes (RULED 09-25). An empty gear slot is nothing there; a blank spells field is the class's own list
  NPC.ABIL = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
  // (10-06: the worn places beyond these six are appended -- js/rules.js R.PLACES: the second ring, the feet, the neck -- so a code made before them still decodes: a short code has nothing there)
  NPC.GEAR = ['weapon', 'armor', 'shield', 'alt', 'ring', 'cloak', 'ring2', 'feet', 'neck'];
  NPC.decode = function (code) {
    var parts = String(code).split('+'), picks = R.picksParse ? R.picksParse(parts.slice(1)) : null; code = parts[0]; // (a made one's level picks ride after its word: 10-14)
    var f = String(code).slice(1).split('.'), cls = (f[0] || '').toLowerCase();
    if (!C[cls]) return null;
    var lvl = Math.max(1, Math.min(NPC.maxLvl(cls), +f[1] || 1)), race = NPC.RACES[(f[2] || '').toLowerCase()] ? (f[2] || '').toLowerCase() : 'human';
    var nums = (f[3] || '').split('-').map(Number), abil = null;
    if (nums.length === 6 && nums.every(function (n) { return n >= 1 && n <= 30; })) { abil = {}; NPC.ABIL.forEach(function (k, i) { abil[k] = nums[i]; }); }
    var gear = (f[4] || '').split('_'), equip = {}, alt = null;
    NPC.GEAR.forEach(function (k, i) { var id = gear[i] || ''; if (!id || !DS.DATA.items[id]) { if (k !== 'alt') equip[k] = null; return; } if (k === 'alt') alt = id; else equip[k] = id; }); var offG = gear[NPC.GEAR.length]; if (offG && DS.DATA.items[offG]) equip.offhand = offG; // (the OFFHAND's weapon, a tenth field only when there is one: every word made before reads as it did -- 10-15)
    var name = (f[5] || '').replace(/_/g, ' ').trim() || (R.CLASSES[cls].name + ' ' + lvl);
    var known = f[6] ? f[6].split('-').filter(function (id) { return !!(DS.DATA.spells[id] || (D.EXTRA_SPELLS || {})[id]); }) : null;
    var sp = { cls: cls, lvl: lvl, race: race, name: name, named: true, custom: true, maxhp: true, asis: !!abil, equip: equip, alt: alt, code: code };
    if (abil) sp.abil = abil;
    if (known) sp.known = known;
    if (C[cls].pact) sp.pact = C[cls].pact;
    if (f[7] && (R.STYLE_FOR[cls] || []).indexOf(f[7]) >= 0) sp.style = f[7]; // (the fighting style picked, 10-06: a word made before it has none, and fights by the class's)
    var so = f[8] && R.subOpt && R.subOpt(cls, f[8]); // (the subclass picked, 10-14 -- js/rules.js R.SUBCLASSES: a word made before it has none, and is the SRD's)
    if (so && lvl >= R.SUBCLASSES[cls].at) sp.subclass = so.name;
    if (f[9]) NPC.optRead(cls, f[9], lvl, sp); // (the class options picked: metamagic, invocations, the pact, the land -- 10-14)
    if (picks) sp.picks = picks;
    return sp;
  };
  NPC.code = function (sp) {
    var ab = sp.abil ? NPC.ABIL.map(function (k) { return sp.abil[k]; }).join('-') : '';
    var eq = sp.equip || {}, gear = NPC.GEAR.map(function (k) { return k === 'alt' ? (sp.alt || '') : (eq[k] || ''); }).join('_') + (eq.offhand ? '_' + eq.offhand : '');
    var name = String(sp.name || '').replace(/[^A-Za-z0-9 \-']/g, '').replace(/'/g, '').trim().replace(/ +/g, '_');
    var so = sp.subclass && R.subOpt ? R.subOpt(sp.cls, sp.subclass) : null;
    return '~' + [sp.cls, sp.lvl, sp.race || 'human', ab, gear, name, (sp.known || []).join('-'), sp.style || '', so && !so.srd ? so.id : '', NPC.optWord(sp.cls, sp)].join('.').replace(/\.+$/, '')
      + (sp.picks && R.picksWord ? R.picksWord(sp.picks).map(function (p) { return '+' + p; }).join('') : ''); // (its level picks, after the word: 10-14)
  };
  // the class floor from a URL: ?npc=cleric,wizard&lvl=5 -- those against the four at that level; &vs=fighter,rogue -- a band instead
  // of the four (yours to run); an entry like higertha or druid:3:dwarf names one (NPC.spec); &watch -- your side run by the class
  // AI too, and you watch (09-28h: the class NPCs handoff's "a small, welcome addition")
  // the class floor from its door records its fights (10-06, Griz: "yes" -- every row he clicks through on situations.html lands in R's file): not &watch (no hands
  // to read), not a bench (which calls D.npcFight itself and never asks)
  D.npcRecord = function (q) {
    // (a WATCHED fight records too since 11-20 -- the lanes desk could not read back his watch of the formation door: "A watched fight leaves NO play record"; the AI's fight is kept
    // by its log, record.js REC.checkpoint, and named as watched)
    var watched = /[?&]watch\b/.test(q);
    var get = function (k) { var m = new RegExp('[?&]' + k + '=([^&]*)').exec(q); return m ? decodeURIComponent(m[1]) : null; };
    var L = Math.max(1, Math.min(12, +(get('lvl') || get('level')) || 5)), vs = get('vs'), fm = /[?&]formation=(\d+),(\d+)/.exec(q);
    return { record: { fight: 'npc', name: (watched ? 'Watched -- ' : '') + 'The class floor: ' + (get('npc') || 'fighter').split(',').join(', ') + ' against ' + (fm ? fm[1] + ' shields and ' + fm[2] + ' pikes' : vs ? vs.split(',').join(', ') : 'our four') + (get('map') ? ' on ' + get('map') : '') + (get('seed') ? ' (seed ' + get('seed') + ')' : ''), level: L } };
  };
  D.npcFight = function (q, o) {
    var get = function (k) { var m = new RegExp('[?&]' + k + '=([^&]*)').exec(q); return m ? decodeURIComponent(m[1]) : null; };
    var L = Math.max(1, Math.min(12, +(get('lvl') || get('level')) || 5)), foes = (get('npc') || 'fighter').split(',').filter(Boolean), vs = get('vs');
    var what = foes.map(function (w) { var s = NPC.spec(w, L); return s ? (s.name || R.CLASSES[s.cls].name) : w; }).join(', ');
    // a testing room's knobs (10-01, Griz: "set me up a room full of wizards with the different familiars"): &fam=owl,bat,... a familiar to
    // each of the vs= band in order (js/rules.js R.FAMILIARS: owl, snowyowl, bat, rat, spider, frog, snake); &map= another grid map than the
    // Hex floor (data/maps.js, data/cavern.js); &dark the dark on it (torchdark, and the eyes under the mouse: js/light.js L.viewMap)
    var vsl = vs ? vs.split(',').filter(Boolean) : [], fams = (get('fam') || '').split(',').filter(Boolean);
    var familiars = fams.map(function (k, i) { return vsl[i] && R.FAMILIARS[k] ? { kind: k, by: 'p' + i + '-' + vsl[i].split(':')[0] } : null; }).filter(Boolean);
    var map = get('map'), dark = /[?&]dark\b/.test(q) ? true : null;
    // a test's setting (10-14, the campfire's door): &items=oil:3,torch:1 those stacks in the pack at that many; &foeat=x,y;x,y the foes on those squares, in order;
    // &partyat=x,y the first hero there -- so a thing to be tried stands where the trying is (the troll beside the camp's fire, in its light)
    var pairs = function (s) { return (s || '').split(';').map(function (p) { var a = p.split(',').map(Number); return a.length === 2 && isFinite(a[0]) && isFinite(a[1]) ? a : null; }).filter(Boolean); };
    var itemsTest = (get('items') || '').split(',').filter(Boolean).map(function (s) { var a = s.split(':'); return [a[0], Math.max(0, +a[1] || 1)]; });
    if (get('seed')) D.seed = +get('seed') | 0; // (&seed=<n>: a bench fight of that seed, roll for roll, with &watch -- dev/bench16.js mode=mascots names its seeds; 10-07)
    return new D.Battle(Object.assign({ npc: { foes: foes, party: vsl.length ? vsl : null }, watch: /[?&]watch\b/.test(q), flyTest: /[?&]fly\b/.test(q), legendTest: /[?&]legend\b/.test(q), breathTest: get('breath'), mineTest: /[?&]mine\b/.test(q), gazeTest: /[?&]gaze\b/.test(q), fearTest: get('afraid') || (/[?&]afraid\b/.test(q) ? '1' : null), shakenTest: /[?&]shaken\b/.test(q), spellsTest: get('spells'), familiars: familiars, itemsTest: itemsTest, wieldTest: get('wield') || null, foeAt: pairs(get('foeat')), hangTest: +get('hang') || 0, partyAt: pairs(get('partyat'))[0] || null, fightDef: D.classFight(L, { what: what, map: map && D.MAPS[map] ? map : null, dark: dark, defend: /[?&]defend\b/.test(q), doors: /[?&]doors\b/.test(q) }) }, o || {}));
  };
  NPC.build = function (word, lvl, side, o) {
    // (a word, a spec, or { word, hpLeft, slotsLeft, featsLeft, ... }: the Pocket DM's carry between rungs rides on the word's spec)
    var sp = typeof word === 'string' ? NPC.spec(word, lvl) : word && word.word ? Object.assign({}, NPC.spec(word.word, lvl) || {}, word) : word;
    if (!sp || (!sp.cls && !sp.hero)) return null;
    /* a bare word that names a monster's row is the monster on the foes' side (11-12, Griz at the Pocket DM's shelf: "what's up with these troopers?" -- the Trooper, the SRD Guard
       at CR 1/8, came out as the first game's guest trooper, a fighter of the fight's level: 48 HP and a warhammer for 12 sp); the guest is still `trooper:5` and the roster's */
    if (sp.hero && side === 'foe' && typeof word === 'string' && D.FOES && D.FOES[word]) return null;
    if (sp.hero) return NPC.heroUnit(sp, side, o);
    var h = NPC.sheet(sp);
    var u = NPC.unit(h, side || 'foe', Object.assign({ named: sp.named, sheet: sp.look || null }, o || {})); // (a named one's own figure: Talmok's)
    if (h.script && u.side === 'party') { u.guest = true; u.classAI = true; } // (the king on the party's side fights his own way -- js/pyro.js; the Pocket DM, 10-02)
    if (sp.soldiering) u.soldiering = true; // (trained by the spec: the formation door below, 11-20)
    return u;
  };
  // THE FORMATION DOOR (11-20, Griz: "Spin up a fight with a party of 4 shield wall guys and 4 pike guys vs 2 Ogres and let me play around with what we have please"):
  // &formation=<shields>,<pikes> on the class floor makes the party that many dwarf fighters of the fight's level, every one trained in Soldiering (js/features.js) --
  // the shield-bearers with a longsword, a shield and the Defense style, the pikers with a pike and Great Weapon Fighting. They are the class floor's fighters (the player's
  // hands, his levels), not the garrison's blocks. &vs= is set aside; &watch puts them on the AI. deep16/?npc=ogre,ogre&formation=4,4&lvl=3. THE DRAWN ROWS (11-20, his
  // "wanna wait til we have the visuals proper before I work test it more"): the shields wear halldor_p2 (its `push` row), the pikes the pike trooper's trooperpike_p2 (its
  // `pikerank` row) -- the formation seat's call of the two sheets with a `push` row, Halldor's over Hedda's
  NPC.formation = function (nW, nP, L) {
    var out = [];
    for (var i = 0; i < nW; i++) out.push({ cls: 'fighter', lvl: L, race: 'dwarf', name: 'Shield ' + (i + 1), style: 'defense', soldiering: true, look: 'halldor_p2', equip: { weapon: 'longsword', shield: 'shield' } });
    for (var j = 0; j < nP; j++) out.push({ cls: 'fighter', lvl: L, race: 'dwarf', name: 'Pike ' + (j + 1), style: 'gwf', soldiering: true, look: 'trooperpike_p2', equip: { weapon: 'pike', shield: null } });
    return out;
  };
  var npcFight0 = D.npcFight;
  D.npcFight = function (q, o) {
    var m = /[?&]formation=(\d+),(\d+)/.exec(q || '');
    if (!m) return npcFight0.apply(this, arguments);
    var L = Math.max(1, Math.min(12, +((/[?&]lvl=(\d+)/.exec(q) || [])[1]) || 5));
    var specs = NPC.formation(Math.min(8, +m[1]), Math.min(8, +m[2]), L);
    if (/[?&]untrained\b/.test(q)) specs.forEach(function (sp) { sp.soldiering = false; }); // (&untrained: the same eight and kit, no Soldiering -- the bench's other half)
    var B = npcFight0.call(this, String(q).replace(/([?&])vs=[^&]*/, '$1'), o);
    B.o.npc.party = specs.map(function (sp, i) { return Object.assign({ id: 'p' + i + '-' + (sp.equip.shield ? 'shield' : 'pike') }, sp); }); // (Battle.enter builds the party from these: battle.js)
    return B;
  };
  // THE DAGGER UNDERFOOT, STAGED (11-24, the seat eyes-1124 -- his "seemed like there were 2 daggers and I got an extra free action pickup at end of turn - discuss" on the card
  // eyes-pickup-underfoot-1121, whose door never brought a turn begun on the dagger: the throw's free draw refilled the off hand from the carried one, and a walk over the
  // dagger took it up on the way): &underfoot on the class floor -- the first of ours with a weapon in the off hand begins the fight with it thrown and lying on the square it
  // stands on (thrown the round before and walked onto with the hand on an object already spent), a handaxe of nobody's beside it on the same square. Its first turn begins
  // on them: its own taken up (js/battle.js Battle.groundUnder), the other left for PICK UP
  var npcFight1 = D.npcFight;
  D.npcFight = function (q, o) {
    var B = npcFight1.apply(this, arguments);
    if (!/[?&]underfoot\b/.test(q || '')) return B;
    var e0 = B.enter;
    B.enter = function () {
      e0.apply(this, arguments);
      var u = this.units.filter(function (w) { return w.side === 'party' && !w.familiar && w.offhand && w.src && w.src.equip && w.src.equip.offhand; })[0]; if (!u) return;
      var id = u.src.equip.offhand, it = R.item ? R.item(id) : null, nm = (it && it.name) || u.offhand.name;
      u.offhandThrown = true;
      (this.ground = this.ground || []).push({ id: id, name: nm, x: u.x, y: u.y, by: u.id, how: 'off', atk: null }, { id: 'handaxe', name: 'Handaxe', x: u.x, y: u.y, by: 'nobody', how: 'pack', atk: null });
      if (this.logOnly) this.logOnly(['(the door: ' + u.name + '\'s ' + String(nm).toLowerCase() + ' lies underfoot, thrown the round before, the off hand empty; a handaxe beside it)']);
    };
    return B;
  };
  // CONDITIONS AT THE START (11-24, the seat eyes-1124: a testing room's knob, as &afraid -- the eyes cards of the menu's portrait tints and STATUS's EFFECTS open on them):
  // &conds=poisoned:1,restrained:2,paralyzed:3,light:4 lays each condition on the nth of ours (in the party's order) as the fight begins -- laid by their first foe (a web's
  // hold, not a grip: no `grapple`), the Light by our first wizard. A fight's own rules then run them as any (a save at a turn's end, the hour)
  var npcFight2 = D.npcFight;
  D.npcFight = function (q, o) {
    var B = npcFight2.apply(this, arguments), cq = /[?&]conds=([a-z:0-9,]+)/i.exec(q || '');
    if (!cq) return B;
    var e0 = B.enter;
    B.enter = function () {
      e0.apply(this, arguments);
      var ours = this.units.filter(function (w) { return w.side === 'party' && !w.familiar; }), foe = this.units.filter(function (w) { return w.side === 'foe'; })[0], wiz = ours.filter(function (w) { return w.cls === 'wizard'; })[0], said = [];
      cq[1].split(',').forEach(function (p) {
        var a = p.split(':'), k = a[0], u = ours[(+a[1] || 1) - 1]; if (!k || !u) return;
        var by = k === 'light' ? (wiz || u).id : foe ? foe.id : u.id;
        u.conds[k] = k === 'light' ? { by: by, from: null, lv: 0 } : { by: by };
        if (k === 'paralyzed' || k === 'stunned') u.conds.incapacitated = { by: by };
        said.push(u.name + ' ' + k);
      });
      if (said.length && this.logOnly) this.logOnly(['(the door: ' + said.join(', ') + ')']);
    };
    return B;
  };
  // THE SOLDIERING GROUPS (2026-12-02, Griz to the Code tab, 12-01: "Start a fable seat with a commander unit, shield row and pike row (with version you finish building)
  // for dwarves and dominion (like drill sgt for dwarves and Ledger or other fella for dominion), maybe with dwarven crossbow & cleric variants and Dominion Lady and Mender
  // variants) that are roughly balanced against each other - and then bench those groups against various groups of opponents to figure out how the AI can best use these
  // soldiering groups"). Each a line-up of data/foes.js blocks that exist -- nothing new made: a commander, a shield row, a pike row. The COUNTS are the bench's
  // (dev/bench_soldier.py, mode=soldier1202: dwarves against Dominion both ways); the blocks are untouched. The dwarves' cleric is a dwarf cleric of the 2nd level off the class floor (his 12-02, "make the drill sgt and cleric such they do okay vs a lady and a mender without any troops then use those versions for the benching": the Drill-sergeant with a cleric 2 took 17 of 40 from the Lady and the Mender, with a cleric 3 or Ingrith 36, with a cleric 1 15; Torvald, CR 3, 35) -- once the Dwarf Cleric's block, Torvald's
  // (CR 3, a cleric 5 -- the only dwarf cleric there is; the seat's stand-in, his to overrule); the Dominion's pike row is its draggers ("we'll waive the glaive and call
  // that the draggers pike", 11-24), who keep their Wagon Drill.
  // THE DOOR: a word `@<group>` in ?npc= stands the group on the foes' side; &side=@<group> (or a list of kinds) stands one on the party's squares, run by the AI
  // (js/battle.js `foe:<kind>`); with no &side= the group meets the four. deep16/?npc=@dwarfline&side=@dominionline&lvl=3&watch
  NPC.GROUPS = {
    dwarfline: { name: 'The Dwarf Line', kinds: ['drillsergeant', 'trooper', 'trooper', 'trooper', 'trooperpike', 'trooperpike', 'trooperpike'] },
    dwarfbows: { name: 'The Dwarf Line, with crossbows', kinds: ['drillsergeant', 'trooper', 'trooper', 'trooper', 'trooperpike', 'trooperpike', 'trooperxbow', 'trooperxbow'] },
    dwarfcleric: { name: 'The Dwarf Line, with a cleric', kinds: ['drillsergeant', 'trooper', 'trooper', 'trooper', 'trooperpike', 'trooperpike', 'cleric:2:dwarf'] },
    dominionline: { name: 'The Dominion Line', kinds: ['sergeantledger', 'dominion', 'dominion', 'dragger', 'dragger', 'dragger'] },
    dominionlady: { name: 'The Dominion Line, with the Lady', kinds: ['sergeantledger', 'dominion', 'dragger', 'patrollady'] },
    dominionmender: { name: 'The Dominion Line, with the Mender', kinds: ['sergeantledger', 'dominion', 'dominion', 'dragger', 'dragger', 'mender'] }
  };
  NPC.groupKinds = function (list) { // ('@dwarfline,ogre' -> its kinds, in order; a word that names no group stays as it is)
    var out = [];
    String(list || '').split(',').filter(Boolean).forEach(function (w) { var g = w.charAt(0) === '@' ? NPC.GROUPS[w.slice(1)] : null; if (g) out = out.concat(g.kinds); else out.push(w); });
    return out;
  };
  var npcFight3 = D.npcFight;
  D.npcFight = function (q, o) {
    q = String(q || '');
    var get = function (k) { var m = new RegExp('[?&]' + k + '=([^&]*)').exec(q); return m ? decodeURIComponent(m[1]) : null; };
    var npc = get('npc'), side = get('side');
    if (npc && npc.indexOf('@') >= 0) q = q.replace(/([?&]npc=)[^&]*/, '$1' + NPC.groupKinds(npc).join(','));
    if (!side) return npcFight3.call(this, q, o);
    var kinds = NPC.groupKinds(side); // (a word that names no block is the class floor's own: ingrith, cleric:3 -- a named one or a class NPC beside the blocks)
    var B = npcFight3.call(this, q.replace(/([?&])vs=[^&]*/, '$1'), o);
    if (kinds.length) B.o.npc.party = kinds.map(function (k) { return D.FOES[k] ? 'foe:' + k : k; });
    return B;
  };
  var npcRecord3 = D.npcRecord;
  D.npcRecord = function (q) {
    q = String(q || '');
    var r = npcRecord3.call(this, q), m = /[?&]side=([^&]*)/.exec(q), n = /[?&]npc=([^&]*)/.exec(q);
    var word = function (s) { return decodeURIComponent(s).split(',').map(function (w) { var g = w.charAt(0) === '@' ? NPC.GROUPS[w.slice(1)] : null; return g ? g.name : w; }).join(', '); };
    if (r && r.record && ((m && m[1]) || (n && n[1].indexOf('@') >= 0))) r.record.name = (/[?&]watch\b/.test(q) ? 'Watched -- ' : '') + 'The class floor: ' + word(n ? n[1] : 'fighter') + ' against ' + (m && m[1] ? word(m[1]) : 'our four') + (/[?&]seed=(\d+)/.test(q) ? ' (seed ' + /[?&]seed=(\d+)/.exec(q)[1] + ')' : '');
    return r;
  };
})();
