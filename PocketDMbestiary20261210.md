---
title: The Pocket DM bestiary against the SRD 5.1 -- the diff of 2026-12-10
made: 2026-12-10, a Code tab he opened (config echo claude-fable-5-2), door 2026-12-10T23:06Z, in the shared checkout on main
his word: *"Please find 12 creatures in the SRD not already in the pocket DM and make art requests for them in the outbox"*, then *"include yours as having been asked and save the diff as PocketDMbestiary20261210.md"*
how: every stat block headed in `srd/monsters/*.md`, `srd/19-misc-creatures.md` and `srd/20-npcs.md` (a size-and-type line and a Challenge line), against `deep16/data/foes.js`. ON THE GRID = a foe block there cites it as "SRD 5.1 <name>". A script matched names; nobody read each row. "named in foes.js" = the name appears there without that citation (a comment, a variant, a familiar shape): a lead, not a verdict. "named in art-wanted / art-in-hand" = the name appears in that file: also a lead. The earlier scout, by biome, is `deep16-srd-not-yet.md` (10-08).
---

# The Pocket DM bestiary against the SRD 5.1 (2026-12-10)

**317 SRD stat blocks found. 87 are cited by a foe block on the grid. 230 are not.** Twelve of those were asked of the art desk today (art-wanted 127 to 138, sent to the art desk the same day, the zips in `deep16/_src/art-desk/sent/`).

## Asked today (the twelve)

| art-wanted | creature | CR | size and type | SRD file | the zip |
|---|---|---|---|---|---|
| 127 | Zombie | 1/4 | Medium undead, neutral evil | `srd/monsters/z.md` | `ASK-2026-12-10-srd-zombie.zip` |
| 128 | Ghoul | 1 | Medium undead, chaotic evil | `srd/monsters/g.md` | `ASK-2026-12-10-srd-ghoul.zip` |
| 129 | Kobold | 1/8 | Small humanoid (kobold), lawful evil | `srd/monsters/k.md` | `ASK-2026-12-10-srd-kobold.zip` |
| 130 | Lizardfolk | 1/2 | Medium humanoid (lizardfolk), neutral | `srd/monsters/l.md` | `ASK-2026-12-10-srd-lizardfolk.zip` |
| 131 | Giant Scorpion | 3 | Large beast, unaligned | `srd/19-misc-creatures.md` | `ASK-2026-12-10-srd-giantscorpion.zip` |
| 132 | Minotaur | 3 | Large monstrosity, chaotic evil | `srd/monsters/m.md` | `ASK-2026-12-10-srd-minotaur.zip` |
| 133 | Mummy | 3 | Medium undead, lawful evil | `srd/monsters/m.md` | `ASK-2026-12-10-srd-mummy.zip` |
| 134 | Wight | 3 | Medium undead, neutral evil | `srd/monsters/w.md` | `ASK-2026-12-10-srd-wight.zip` |
| 135 | Death Dog | 1 | Medium monstrosity, neutral evil | `srd/19-misc-creatures.md` | `ASK-2026-12-10-srd-deathdog.zip` |
| 136 | Panther | 1/4 | Medium beast, unaligned | `srd/19-misc-creatures.md` | `ASK-2026-12-10-srd-panther.zip` |
| 137 | Medusa | 6 | Medium monstrosity, lawful evil | `srd/monsters/m.md` | `ASK-2026-12-10-srd-medusa.zip` |
| 138 | Gorgon | 5 | Large monstrosity, unaligned | `srd/monsters/g.md` | `ASK-2026-12-10-srd-gorgon.zip` |

## Not on the grid (230), by CR

| CR | creature | size and type | foes.js | art |
|---|---|---|---|---|
| 0 | Awakened Shrub | Small plant, unaligned |  |  |
| 0 | Baboon | Small beast, unaligned |  |  |
| 0 | Badger | Tiny beast, unaligned |  |  |
| 0 | Bat | Tiny beast, unaligned | named in foes.js | named in art-in-hand |
| 0 | Cat | Tiny beast, unaligned | named in foes.js | named in art-in-hand |
| 0 | Crab | Tiny beast, unaligned |  | named in art-in-hand |
| 0 | Deer | Medium beast, unaligned |  |  |
| 0 | Eagle | Small beast, unaligned |  | named in art-in-hand |
| 0 | Frog | Tiny beast, unaligned | named in foes.js | named in art-in-hand |
| 0 | Goat | Medium beast, unaligned |  |  |
| 0 | Hawk | Tiny beast, unaligned | named in foes.js |  |
| 0 | Homunculus | Tiny construct, neutral |  |  |
| 0 | Jackal | Small beast, unaligned | named in foes.js |  |
| 0 | Lemure | Medium fiend (devil), lawful evil |  |  |
| 0 | Lizard | Tiny beast, unaligned |  | named in art-in-hand |
| 0 | Octopus | Small beast, unaligned |  |  |
| 0 | Quipper | Tiny beast, unaligned |  |  |
| 0 | Rat | Tiny beast, unaligned | named in foes.js | named in art-in-hand |
| 0 | Raven | Tiny beast, unaligned |  |  |
| 0 | Scorpion | Tiny beast, unaligned |  | named in art-in-hand |
| 0 | Sea Horse | Tiny beast, unaligned |  |  |
| 0 | Shrieker | Medium plant, unaligned |  | named in art-in-hand |
| 0 | Vulture | Medium beast, unaligned |  | named in art-in-hand |
| 0 | Weasel | Tiny beast, unaligned |  |  |
| 1/8 | Blood Hawk | Small beast, unaligned |  |  |
| 1/8 | Camel | Large beast, unaligned |  |  |
| 1/8 | Cultist | Medium humanoid (any race), any non-good alignment |  |  |
| 1/8 | Flying Snake | Tiny beast, unaligned |  |  |
| 1/8 | Giant Crab | Medium beast, unaligned |  |  |
| 1/8 | Giant Weasel | Medium beast, unaligned |  |  |
| 1/8 | Kobold | Small humanoid (kobold), lawful evil |  | ASKED 2026-12-10, art-wanted 129 (sent) |
| 1/8 | Mastiff | Medium beast, unaligned | named in foes.js | named in art-in-hand |
| 1/8 | Merfolk | Medium humanoid (merfolk), neutral |  |  |
| 1/8 | Mule | Medium beast, unaligned | named in foes.js | named in art-in-hand |
| 1/8 | Noble | Medium humanoid (any race), any alignment |  | named in art-in-hand |
| 1/8 | Pony | Medium beast, unaligned |  | named in art-wanted |
| 1/8 | Tribal Warrior | Medium humanoid (any race), any alignment |  |  |
| 1/4 | Acolyte | Medium humanoid (any race), any alignment |  |  |
| 1/4 | Blink Dog | Medium fey, lawful good |  |  |
| 1/4 | Boar | Medium beast, unaligned | named in foes.js | named in art-in-hand |
| 1/4 | Constrictor Snake | Large beast, unaligned |  |  |
| 1/4 | Draft Horse | Large beast, unaligned |  | named in art-in-hand |
| 1/4 | Dretch | Small fiend (demon), chaotic evil |  |  |
| 1/4 | Elf, Drow | Medium humanoid (elf), neutral evil |  |  |
| 1/4 | Elk | Large beast, unaligned |  |  |
| 1/4 | Flying Sword | Small construct, unaligned |  |  |
| 1/4 | Giant Badger | Medium beast, unaligned |  |  |
| 1/4 | Giant Lizard | Large beast, unaligned |  |  |
| 1/4 | Giant Owl | Large beast, neutral |  | named in art-in-hand |
| 1/4 | Giant Poisonous Snake | Medium beast, unaligned |  |  |
| 1/4 | Panther | Medium beast, unaligned |  | ASKED 2026-12-10, art-wanted 136 (sent) |
| 1/4 | Pseudodragon | Tiny dragon, neutral good |  |  |
| 1/4 | Riding Horse | Large beast, unaligned |  | named in art-in-hand |
| 1/4 | Sprite | Tiny fey, neutral good | named in foes.js | named in art-in-hand |
| 1/4 | Steam Mephit | Small elemental, neutral evil |  |  |
| 1/4 | Swarm of Ravens | Medium swarm of Tiny beasts, unaligned |  |  |
| 1/4 | Zombie | Medium undead, neutral evil |  | ASKED 2026-12-10, art-wanted 127 (sent) |
| 1/2 | Ape | Medium beast, unaligned | named in foes.js | named in art-in-hand |
| 1/2 | Black Bear | Medium beast, unaligned | named in foes.js |  |
| 1/2 | Crocodile | Large beast, unaligned |  |  |
| 1/2 | Dust Mephit | Small elemental, neutral evil |  |  |
| 1/2 | Giant Goat | Large beast, unaligned |  |  |
| 1/2 | Giant Sea Horse | Large beast, unaligned |  |  |
| 1/2 | Giant Wasp | Medium beast, unaligned |  |  |
| 1/2 | Gnome, Deep (Svirfneblin) | Small humanoid (gnome), neutral good |  |  |
| 1/2 | Lizardfolk | Medium humanoid (lizardfolk), neutral |  | ASKED 2026-12-10, art-wanted 130 (sent) |
| 1/2 | Magma Mephit | Small elemental, neutral evil |  |  |
| 1/2 | Magmin | Small elemental, chaotic neutral |  |  |
| 1/2 | Orc | Medium humanoid (orc), chaotic evil | named in foes.js | named in art-in-hand |
| 1/2 | Reef Shark | Medium beast, unaligned |  |  |
| 1/2 | Sahuagin | Medium humanoid (sahuagin), lawful evil |  |  |
| 1/2 | Satyr | Medium fey, chaotic neutral |  |  |
| 1/2 | Shadow | Medium undead, chaotic evil |  | named in art-in-hand |
| 1/2 | Warhorse | Large beast, unaligned |  | named in art-in-hand |
| 1/2 | Warhorse Skeleton | Large undead, lawful evil |  |  |
| 1 | Brass Dragon Wyrmling | Medium dragon, chaotic good |  |  |
| 1 | Brown Bear | Large beast, unaligned | named in foes.js | named in art-in-hand |
| 1 | Copper Dragon Wyrmling | Medium dragon, chaotic good |  |  |
| 1 | Death Dog | Medium monstrosity, neutral evil |  | ASKED 2026-12-10, art-wanted 135 (sent) |
| 1 | Dire Wolf | Large beast, unaligned | named in foes.js |  |
| 1 | Dryad | Medium fey, neutral |  |  |
| 1 | Ghoul | Medium undead, chaotic evil |  | ASKED 2026-12-10, art-wanted 128 (sent) |
| 1 | Giant Eagle | Large beast, neutral good |  |  |
| 1 | Giant Octopus | Large beast, unaligned |  |  |
| 1 | Giant Toad | Large beast, unaligned |  |  |
| 1 | Giant Vulture | Large beast, neutral evil |  |  |
| 1 | Hippogriff | Large monstrosity, unaligned |  | named in art-in-hand |
| 1 | Imp | Tiny fiend (devil, shapechanger), lawful evil | named in foes.js | named in art-in-hand |
| 1 | Lion | Large beast, unaligned | named in foes.js | named in art-in-hand |
| 1 | Quasit | Tiny fiend (demon, shapechanger), chaotic evil |  |  |
| 1 | Specter | Medium undead, chaotic evil |  |  |
| 1 | Swarm of Quippers | Medium swarm of Tiny beasts, unaligned |  |  |
| 1 | Tiger | Large beast, unaligned |  | named in art-in-hand |
| 2 | Awakened Tree | Huge plant, unaligned |  |  |
| 2 | Azer | Medium elemental, lawful neutral |  |  |
| 2 | Black Dragon Wyrmling | Medium dragon, chaotic evil |  |  |
| 2 | Bronze Dragon Wyrmling | Medium dragon, lawful good |  |  |
| 2 | Centaur | Large monstrosity, neutral good |  | named in art-wanted |
| 2 | Druid | Medium humanoid (any race), any alignment |  | named in art-wanted |
| 2 | Ghast | Medium undead, chaotic evil |  |  |
| 2 | Giant Constrictor Snake | Huge beast, unaligned |  |  |
| 2 | Giant Elk | Huge beast, unaligned |  |  |
| 2 | Green Dragon Wyrmling | Medium dragon, lawful evil |  |  |
| 2 | Hunter Shark | Large beast, unaligned |  |  |
| 2 | Merrow | Large monstrosity, chaotic evil |  |  |
| 2 | Mimic | Medium monstrosity (shapechanger), neutral | named in foes.js | named in art-in-hand |
| 2 | Minotaur Skeleton | Large undead, lawful evil |  |  |
| 2 | Ogre Zombie | Large undead, neutral evil |  |  |
| 2 | Plesiosaurus | Large beast, unaligned |  |  |
| 2 | Polar Bear | Large beast, unaligned |  |  |
| 2 | Priest | Medium humanoid (any race), any alignment | named in foes.js | named in art-in-hand |
| 2 | Rhinoceros | Large beast, unaligned |  |  |
| 2 | Saber-Toothed Tiger | Large beast, unaligned |  |  |
| 2 | Sea Hag | Medium fey, chaotic evil |  |  |
| 2 | Silver Dragon Wyrmling | Medium dragon, lawful good |  |  |
| 2 | Swarm of Poisonous Snakes | Medium swarm of Tiny beasts, unaligned |  |  |
| 2 | Wererat | Medium humanoid (human, shapechanger), lawful evil |  | named in art-in-hand |
| 2 | White Dragon Wyrmling | Medium dragon, chaotic evil |  |  |
| 2 | Will-o’-Wisp | Tiny undead, chaotic evil |  |  |
| 3 | Bearded Devil | Medium fiend (devil), lawful evil |  |  |
| 3 | Blue Dragon Wyrmling | Medium dragon, lawful evil |  |  |
| 3 | Doppelganger | Medium monstrosity (shapechanger), neutral |  |  |
| 3 | Giant Scorpion | Large beast, unaligned |  | ASKED 2026-12-10, art-wanted 131 (sent) |
| 3 | Gold Dragon Wyrmling | Medium dragon, lawful good |  |  |
| 3 | Killer Whale | Huge beast, unaligned |  |  |
| 3 | Knight | Medium humanoid (any race), any alignment | named in foes.js |  |
| 3 | Minotaur | Large monstrosity, chaotic evil |  | ASKED 2026-12-10, art-wanted 132 (sent) |
| 3 | Mummy | Medium undead, lawful evil |  | ASKED 2026-12-10, art-wanted 133 (sent) |
| 3 | Nightmare | Large fiend, neutral evil |  |  |
| 3 | Wight | Medium undead, neutral evil |  | ASKED 2026-12-10, art-wanted 134 (sent) |
| 4 | Couatl | Medium celestial, lawful good |  |  |
| 4 | Elephant | Huge beast, unaligned |  |  |
| 4 | Ghost | Medium undead, any alignment |  | named in art-in-hand |
| 4 | Red Dragon Wyrmling | Medium dragon, chaotic evil |  |  |
| 4 | Succubus/Incubus | Medium fiend (shapechanger), neutral evil |  |  |
| 4 | Wereboar | Medium humanoid (human, shapechanger), neutral evil |  | named in art-in-hand |
| 4 | Weretiger | Medium humanoid (human, shapechanger), neutral |  | named in art-in-hand |
| 5 | Air Elemental | Large elemental, neutral |  |  |
| 5 | Barbed Devil | Medium fiend (devil), lawful evil |  |  |
| 5 | Fire Elemental | Large elemental, neutral |  |  |
| 5 | Flesh Golem | Medium construct, neutral |  |  |
| 5 | Giant Crocodile | Huge beast, unaligned |  |  |
| 5 | Giant Shark | Huge beast, unaligned |  |  |
| 5 | Gladiator | Medium humanoid (any race), any alignment | named in foes.js | named in art-in-hand |
| 5 | Gorgon | Large monstrosity, unaligned |  | ASKED 2026-12-10, art-wanted 138 (sent) |
| 5 | Half-Red Dragon Veteran | Medium humanoid (human), any alignment |  |  |
| 5 | Hill Giant | Huge giant, chaotic evil |  |  |
| 5 | Night Hag | Medium fiend, neutral evil |  |  |
| 5 | Salamander | Large elemental, neutral evil |  |  |
| 5 | Triceratops | Huge beast, unaligned |  |  |
| 5 | Unicorn | Large celestial, lawful good |  |  |
| 5 | Werebear | Medium humanoid (human, shapechanger), neutral |  | named in art-in-hand |
| 5 | Wraith | Medium undead, neutral evil |  |  |
| 6 | Chimera | Large monstrosity, chaotic evil |  |  |
| 6 | Invisible Stalker | Medium elemental, neutral |  |  |
| 6 | Mage | Medium humanoid (any race), any alignment | named in foes.js | named in art-in-hand |
| 6 | Mammoth | Huge beast, unaligned |  |  |
| 6 | Medusa | Medium monstrosity, lawful evil |  | ASKED 2026-12-10, art-wanted 137 (sent) |
| 6 | Vrock | Large fiend (demon), chaotic evil |  |  |
| 6 | Young Brass Dragon | Large dragon, chaotic good |  |  |
| 6 | Young White Dragon | Large dragon, chaotic evil |  | named in art-in-hand |
| 7 | Giant Ape | Huge beast, unaligned |  |  |
| 7 | Oni | Large giant, lawful evil | named in foes.js | named in art-in-hand |
| 7 | Young Black Dragon | Large dragon, chaotic evil |  |  |
| 7 | Young Copper Dragon | Large dragon, chaotic good |  |  |
| 8 | Chain Devil | Medium fiend (devil), lawful evil |  |  |
| 8 | Hezrou | Large fiend (demon), chaotic evil |  |  |
| 8 | Hydra | Huge monstrosity, unaligned |  |  |
| 8 | Tyrannosaurus Rex | Huge beast, unaligned |  |  |
| 8 | Young Bronze Dragon | Large dragon, lawful good |  |  |
| 8 | Young Green Dragon | Large dragon, lawful evil |  |  |
| 9 | Bone Devil | Large fiend (devil), lawful evil |  |  |
| 9 | Clay Golem | Large construct, unaligned |  |  |
| 9 | Cloud Giant | Huge giant, neutral good (50%) or neutral evil (50%) |  |  |
| 9 | Fire Giant | Huge giant, lawful evil |  |  |
| 9 | Glabrezu | Large fiend (demon), chaotic evil |  |  |
| 9 | Treant | Huge plant, chaotic good |  |  |
| 9 | Young Blue Dragon | Large dragon, lawful evil |  |  |
| 9 | Young Silver Dragon | Large dragon, lawful good |  |  |
| 10 | Deva | Medium celestial, lawful good |  |  |
| 10 | Guardian Naga | Large monstrosity, lawful good |  |  |
| 10 | Stone Golem | Large construct, unaligned |  |  |
| 10 | Young Gold Dragon | Large dragon, lawful good |  |  |
| 10 | Young Red Dragon | Large dragon, chaotic evil |  |  |
| 11 | Behir | Huge monstrosity, neutral evil |  |  |
| 11 | Djinni | Large elemental, chaotic good |  |  |
| 11 | Efreeti | Large elemental, lawful evil |  |  |
| 11 | Gynosphinx | Large monstrosity, lawful neutral |  |  |
| 11 | Horned Devil | Large fiend (devil), lawful evil |  |  |
| 11 | Remorhaz | Huge monstrosity, unaligned |  |  |
| 11 | Roc | Gargantuan monstrosity, unaligned | named in foes.js | named in art-in-hand |
| 12 | Archmage | Medium humanoid (any race), any alignment |  |  |
| 12 | Erinyes | Medium fiend (devil), lawful evil |  |  |
| 13 | Adult Brass Dragon | Huge dragon, chaotic good |  |  |
| 13 | Adult White Dragon | Huge dragon, chaotic evil |  |  |
| 13 | Nalfeshnee | Large fiend (demon), chaotic evil |  |  |
| 13 | Rakshasa | Medium fiend, lawful evil |  |  |
| 13 | Storm Giant | Huge giant, chaotic good |  |  |
| 14 | Adult Black Dragon | Huge dragon, chaotic evil |  |  |
| 14 | Adult Copper Dragon | Huge dragon, chaotic good |  |  |
| 14 | Ice Devil | Large fiend (devil), lawful evil |  |  |
| 15 | Adult Bronze Dragon | Huge dragon, lawful good |  |  |
| 15 | Adult Green Dragon | Huge dragon, lawful evil |  |  |
| 15 | Mummy Lord | Medium undead, lawful evil |  |  |
| 15 | Purple Worm | Gargantuan monstrosity, unaligned |  |  |
| 16 | Adult Blue Dragon | Huge dragon, lawful evil |  |  |
| 16 | Adult Silver Dragon | Huge dragon, lawful good |  |  |
| 16 | Iron Golem | Large construct, unaligned |  |  |
| 16 | Marilith | Large fiend (demon), chaotic evil |  |  |
| 16 | Planetar | Large celestial, lawful good |  |  |
| 17 | Adult Gold Dragon | Huge dragon, lawful good |  |  |
| 17 | Adult Red Dragon | Huge dragon, chaotic evil |  |  |
| 17 | Androsphinx | Large monstrosity, lawful neutral |  |  |
| 17 | Dragon Turtle | Gargantuan dragon, neutral |  |  |
| 19 | Balor | Huge fiend (demon), chaotic evil |  |  |
| 20 | Ancient Brass Dragon | Gargantuan dragon, chaotic good |  |  |
| 20 | Ancient White Dragon | Gargantuan dragon, chaotic evil |  |  |
| 20 | Pit Fiend | Large fiend (devil), lawful evil |  |  |
| 21 | Ancient Black Dragon | Gargantuan dragon, chaotic evil |  |  |
| 21 | Ancient Copper Dragon | Gargantuan dragon, chaotic good |  |  |
| 21 | Lich | Medium undead, any evil alignment |  | named in art-wanted |
| 21 | Solar | Large celestial, lawful good |  |  |
| 22 | Ancient Bronze Dragon | Gargantuan dragon, lawful good |  |  |
| 22 | Ancient Green Dragon | Gargantuan dragon, lawful evil |  |  |
| 23 | Ancient Blue Dragon | Gargantuan dragon, lawful evil |  |  |
| 23 | Ancient Silver Dragon | Gargantuan dragon, lawful good |  |  |
| 23 | Kraken | Gargantuan monstrosity (titan), chaotic evil |  |  |
| 24 | Ancient Gold Dragon | Gargantuan dragon, lawful good |  |  |
| 24 | Ancient Red Dragon | Gargantuan dragon, chaotic evil |  |  |
| 30 | Tarrasque | Gargantuan monstrosity (titan), unaligned |  |  |

## On the grid (87), by CR

| CR | creature | size and type |
|---|---|---|
| 0 | Commoner | Medium humanoid (any race), any alignment |
| 0 | Giant Fire Beetle | Small beast, unaligned |
| 0 | Hyena | Medium beast, unaligned |
| 0 | Owl | Tiny beast, unaligned |
| 0 | Spider | Tiny beast, unaligned |
| 1/8 | Bandit | Medium humanoid (any race), any non-lawful |
| 1/8 | Giant Rat | Small beast, unaligned |
| 1/8 | Guard | Medium humanoid (any race), any alignment |
| 1/8 | Poisonous Snake | Tiny beast, unaligned |
| 1/8 | Stirge | Tiny beast, unaligned |
| 1/4 | Axe Beak | Large beast, unaligned |
| 1/4 | Giant Bat | Large beast, unaligned |
| 1/4 | Giant Centipede | Small beast, unaligned |
| 1/4 | Giant Frog | Medium beast, unaligned |
| 1/4 | Giant Wolf Spider | Medium beast, unaligned |
| 1/4 | Goblin | Small humanoid (goblinoid), neutral evil |
| 1/4 | Grimlock | Medium humanoid (grimlock), neutral evil |
| 1/4 | Skeleton | Medium undead, lawful evil |
| 1/4 | Swarm of Bats | Medium swarm of Tiny beasts, unaligned |
| 1/4 | Swarm of Rats | Medium swarm of Tiny beasts, unaligned |
| 1/4 | Violet Fungus | Medium plant, unaligned |
| 1/4 | Wolf | Medium beast, unaligned |
| 1/2 | Cockatrice | Small monstrosity, unaligned |
| 1/2 | Darkmantle | Small monstrosity, unaligned |
| 1/2 | Gnoll | Medium humanoid (gnoll), chaotic evil |
| 1/2 | Gray Ooze | Medium ooze, unaligned |
| 1/2 | Hobgoblin | Medium humanoid (goblinoid), lawful evil |
| 1/2 | Ice Mephit | Small elemental, neutral evil |
| 1/2 | Rust Monster | Medium monstrosity, unaligned |
| 1/2 | Scout | Medium humanoid (any race), any alignment |
| 1/2 | Swarm of Insects | Medium swarm of Tiny beasts, unaligned |
| 1/2 | Thug | Medium humanoid (any race), any non-good alignment |
| 1/2 | Worg | Large monstrosity, neutral evil |
| 1 | Animated Armor | Medium construct, unaligned |
| 1 | Bugbear | Medium humanoid (goblinoid), chaotic evil |
| 1 | Duergar | Medium humanoid (dwarf), lawful evil |
| 1 | Giant Hyena | Large beast, unaligned |
| 1 | Giant Spider | Large beast, unaligned |
| 1 | Harpy | Medium monstrosity, chaotic evil |
| 1 | Spy | Medium humanoid (any race), any alignment |
| 2 | Ankheg | Large monstrosity, unaligned |
| 2 | Bandit Captain | Medium humanoid (any race), any non-lawful |
| 2 | Berserker | Medium humanoid (any race), any chaotic alignment |
| 2 | Cult Fanatic | Medium humanoid (any race), any non-good alignment |
| 2 | Ettercap | Medium monstrosity, neutral evil |
| 2 | Gargoyle | Medium elemental, chaotic evil |
| 2 | Gelatinous Cube | Large ooze, unaligned |
| 2 | Giant Boar | Large beast, unaligned |
| 2 | Gibbering Mouther | Medium aberration, neutral |
| 2 | Grick | Medium monstrosity, neutral |
| 2 | Griffon | Large monstrosity, unaligned |
| 2 | Ochre Jelly | Large ooze, unaligned |
| 2 | Ogre | Large giant, chaotic evil |
| 2 | Pegasus | Large celestial, chaotic good |
| 2 | Rug of Smothering | Large construct, unaligned |
| 3 | Basilisk | Medium monstrosity, unaligned |
| 3 | Green Hag | Medium fey, neutral evil |
| 3 | Hell Hound | Medium fiend, lawful evil |
| 3 | Manticore | Large monstrosity, lawful evil |
| 3 | Owlbear | Large monstrosity, unaligned |
| 3 | Phase Spider | Large monstrosity, unaligned |
| 3 | Veteran | Medium humanoid (any race), any alignment |
| 3 | Werewolf | Medium humanoid (human, shapechanger), chaotic |
| 3 | Winter Wolf | Large monstrosity, neutral evil |
| 4 | Black Pudding | Large ooze, unaligned |
| 4 | Chuul | Large aberration, chaotic evil |
| 4 | Ettin | Large giant, chaotic evil |
| 4 | Lamia | Large monstrosity, chaotic evil |
| 5 | Bulette | Large monstrosity, unaligned |
| 5 | Earth Elemental | Large elemental, neutral |
| 5 | Otyugh | Large aberration, neutral |
| 5 | Roper | Large monstrosity, neutral evil |
| 5 | Shambling Mound | Large plant, unaligned |
| 5 | Troll | Large giant, chaotic evil |
| 5 | Vampire Spawn | Medium undead, neutral evil |
| 5 | Water Elemental | Large elemental, neutral |
| 5 | Xorn | Medium elemental, neutral |
| 6 | Drider | Large monstrosity, chaotic evil |
| 6 | Wyvern | Large dragon, unaligned |
| 7 | Shield Guardian | Large construct, unaligned |
| 7 | Stone Giant | Huge giant, neutral |
| 8 | Assassin | Medium humanoid (any race), any non-good alignment |
| 8 | Cloaker | Large aberration, chaotic neutral |
| 8 | Frost Giant | Huge giant, neutral evil |
| 8 | Spirit Naga | Large monstrosity, chaotic evil |
| 10 | Aboleth | Large aberration, lawful evil |
| 13 | Vampire | Medium undead (shapechanger), lawful evil |
